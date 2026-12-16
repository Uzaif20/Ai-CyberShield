
from collections import Counter, deque
from datetime import datetime, timezone
from threading import Lock
from time import time

from scapy.all import (
    AsyncSniffer,
    ARP,
    IP,
    IPv6,
    TCP,
    UDP,
    ICMP,
    conf,
    get_if_list,
)


class CaptureManager:
    """
    Manages passive packet capture and stores packet metadata.

    This implementation:
    - Does not store packet payloads.
    - Does not transmit packets.
    - Keeps bounded in-memory statistics.
    """

    def __init__(self):
        self._lock = Lock()
        self._sniffer = None
        self._running = False
        self._interface = None
        self._started_at = None

        self._reset_statistics()

    def _reset_statistics(self):
        self._total_packets = 0
        self._total_bytes = 0

        self._protocol_counts = Counter()
        self._source_counts = Counter()
        self._destination_counts = Counter()

        self._recent_packets = deque(maxlen=50)
        self._second_buckets = deque(maxlen=60)

    def get_interfaces(self):
        """Return available Scapy interfaces."""

        interfaces = []

        for name in get_if_list():
            device = conf.ifaces.get(name)

            label = (
                getattr(device, "description", None)
                or getattr(device, "network_name", None)
                or name
            )

            addresses = list(
                getattr(device, "ips", []) or []
            )

            interfaces.append({
                "name": name,
                "label": label,
                "addresses": addresses
            })

        return interfaces

    def _record_second(self, current_second):
        """Update packets captured in the current second."""

        if (
            self._second_buckets
            and self._second_buckets[-1]["second"] == current_second
        ):
            self._second_buckets[-1]["packets"] += 1

        else:
            self._second_buckets.append({
                "second": current_second,
                "packets": 1
            })

    def _handle_packet(self, packet):
        """Extract metadata from an individual packet."""

        try:
            source = "N/A"
            destination = "N/A"

            source_port = None
            destination_port = None

            if packet.haslayer(ARP):
                source = packet[ARP].psrc or "N/A"
                destination = packet[ARP].pdst or "N/A"

                protocol = "ARP"

            elif packet.haslayer(IP):
                source = packet[IP].src
                destination = packet[IP].dst

                if packet.haslayer(TCP):
                    protocol = "TCP"
                    source_port = int(packet[TCP].sport)
                    destination_port = int(packet[TCP].dport)

                elif packet.haslayer(UDP):
                    protocol = "UDP"
                    source_port = int(packet[UDP].sport)
                    destination_port = int(packet[UDP].dport)

                elif packet.haslayer(ICMP):
                    protocol = "ICMP"

                else:
                    protocol = "IPv4"

            elif packet.haslayer(IPv6):
                source = packet[IPv6].src
                destination = packet[IPv6].dst

                if packet.haslayer(TCP):
                    protocol = "TCP"
                    source_port = int(packet[TCP].sport)
                    destination_port = int(packet[TCP].dport)

                elif packet.haslayer(UDP):
                    protocol = "UDP"
                    source_port = int(packet[UDP].sport)
                    destination_port = int(packet[UDP].dport)

                else:
                    protocol = "IPv6"

            else:
                protocol = "Other"

            packet_size = len(packet)
            now = time()

            packet_record = {
                "id": None,
                "time": datetime.now(timezone.utc).isoformat(
                    timespec="seconds"
                ),
                "source": str(source),
                "destination": str(destination),
                "protocol": protocol,
                "bytes": packet_size,
                "sourcePort": source_port,
                "destinationPort": destination_port
            }

            with self._lock:
                self._total_packets += 1
                self._total_bytes += packet_size

                self._protocol_counts[protocol] += 1

                if source != "N/A":
                    self._source_counts[source] += 1

                if destination != "N/A":
                    self._destination_counts[destination] += 1

                self._record_second(int(now))

                packet_record["id"] = self._total_packets

                self._recent_packets.appendleft(packet_record)

        except Exception as error:
            print("Packet processing error:", str(error))

    def start(self, interface_name):
        """Start capturing on an authorized, selected local interface."""

        if not isinstance(interface_name, str) or not interface_name.strip():
            raise ValueError("A valid network interface is required.")

        available_names = {
            item["name"] for item in self.get_interfaces()
        }

        if interface_name not in available_names:
            raise ValueError("Selected network interface was not found.")

        with self._lock:
            if self._running:
                raise RuntimeError("Network monitoring is already running.")

            self._reset_statistics()

            self._interface = interface_name
            self._started_at = time()

            sniffer = AsyncSniffer(
                iface=interface_name,
                prn=self._handle_packet,
                store=False,
                promisc=False
            )

            self._sniffer = sniffer
            self._running = True

        try:
            sniffer.start()

        except Exception:
            with self._lock:
                self._running = False
                self._sniffer = None
                self._interface = None

            raise

        return {
            "success": True,
            "status": "running",
            "interface": interface_name,
            "message": "Network packet capture started."
        }

    def stop(self):
        """Stop the current capture safely."""

        with self._lock:
            sniffer = self._sniffer

            if sniffer is None:
                return {
                    "success": True,
                    "status": "stopped",
                    "message": "No active capture was running."
                }

        try:
            if sniffer.running:
                sniffer.stop(join=True)

        finally:
            with self._lock:
                self._running = False
                self._sniffer = None

        return {
            "success": True,
            "status": "stopped",
            "message": "Network packet capture stopped."
        }

    def get_stats(self):
        """Return current packet statistics without packet payloads."""

        with self._lock:
            now = time()
            current_second = int(now)

            # Add an empty bucket when the current second changes.
            if (
                not self._second_buckets
                or self._second_buckets[-1]["second"] != current_second
            ):
                self._second_buckets.append({
                    "second": current_second,
                    "packets": 0
                })

            recent_count = sum(
                item["packets"]
                for item in self._second_buckets
                if current_second - item["second"] < 5
            )

            if self._running and self._started_at:
                elapsed = max(1, min(5, int(now - self._started_at) + 1))
                packet_rate = round(recent_count / elapsed, 2)
                duration = round(now - self._started_at, 1)
            else:
                packet_rate = 0
                duration = 0

            traffic_series = [
                {
                    "time": datetime.fromtimestamp(
                        item["second"]
                    ).strftime("%H:%M:%S"),
                    "packets": item["packets"]
                }
                for item in self._second_buckets
            ]

            return {
                "success": True,
                "status": "running" if self._running else "stopped",
                "interface": self._interface,
                "durationSeconds": duration,
                "totalPackets": self._total_packets,
                "totalBytes": self._total_bytes,
                "packetsPerSecond": packet_rate,
                "protocols": [
                    {
                        "name": name,
                        "count": count
                    }
                    for name, count in self._protocol_counts.most_common()
                ],
                "topSources": [
                    {"ip": ip, "count": count}
                    for ip, count in self._source_counts.most_common(8)
                ],
                "topDestinations": [
                    {"ip": ip, "count": count}
                    for ip, count in self._destination_counts.most_common(8)
                ],
                "recentPackets": list(self._recent_packets),
                "trafficSeries": traffic_series
            }


capture_manager = CaptureManager()
