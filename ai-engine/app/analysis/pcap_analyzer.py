
from collections import Counter, deque
from datetime import datetime, timezone
from scapy.utils import PcapReader
from scapy.layers.l2 import ARP
from scapy.layers.inet import IP, TCP, UDP, ICMP
from scapy.layers.inet6 import IPv6
from scapy.layers.dns import DNS


MAX_PACKETS = 100_000

def analyze_pcap_file(file_object, filename, file_size):
    """
    Analyze a PCAP or PCAPNG file.

    Only packet metadata is extracted.
    Packet payloads are never stored.
    """

    protocol_counts = Counter()
    source_counts = Counter()
    destination_counts = Counter()
    traffic_counts = Counter()

    recent_packets = deque(maxlen=50)

    total_packets = 0
    total_bytes = 0

    first_timestamp = None
    last_timestamp = None

    truncated = False

    reader = PcapReader(file_object)

    try:
        for packet in reader:

            if total_packets >= MAX_PACKETS:
                truncated = True
                break

            total_packets += 1

            packet_size = len(packet)
            total_bytes += packet_size

            source = "N/A"
            destination = "N/A"

            source_port = None
            destination_port = None

            application = "Unknown"

            if packet.haslayer(ARP):
                source = packet[ARP].psrc or "N/A"
                destination = packet[ARP].pdst or "N/A"
                protocol = "ARP"

            else:
                if packet.haslayer(IP):
                    source = packet[IP].src
                    destination = packet[IP].dst
                    protocol = "IPv4"

                elif packet.haslayer(IPv6):
                    source = packet[IPv6].src
                    destination = packet[IPv6].dst
                    protocol = "IPv6"

                else:
                    protocol = "Other"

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

                if packet.haslayer(DNS):
                    application = "DNS"

            try:
                timestamp = float(packet.time)

                timestamp_text = datetime.fromtimestamp(
                    timestamp,
                    timezone.utc
                ).isoformat(timespec="milliseconds")

                second = int(timestamp)

                if first_timestamp is None:
                    first_timestamp = timestamp

                last_timestamp = timestamp

                traffic_counts[second] += 1

            except (ValueError, TypeError, OverflowError, OSError):
                timestamp = None
                timestamp_text = None

            protocol_counts[protocol] += 1

            if source != "N/A":
                source_counts[source] += 1

            if destination != "N/A":
                destination_counts[destination] += 1

            recent_packets.append({
                "id": total_packets,
                "time": timestamp_text,
                "source": source,
                "destination": destination,
                "protocol": protocol,
                "application": application,
                "sourcePort": source_port,
                "destinationPort": destination_port,
                "bytes": packet_size
            })

    finally:
        reader.close()

    duration = 0

    if first_timestamp is not None and last_timestamp is not None:
        duration = round(
            max(0, last_timestamp - first_timestamp),
            3
        )

    traffic_series = [
        {
            "time": datetime.fromtimestamp(
                second,
                timezone.utc
            ).strftime("%H:%M:%S"),
            "packets": count
        }
        for second, count in sorted(traffic_counts.items())[-60:]
    ]

    safe_filename = filename.replace("\\", "/").split("/")[-1]

    return {
        "success": True,
        "filename": safe_filename,
        "fileSizeBytes": file_size,
        "totalPackets": total_packets,
        "totalBytes": total_bytes,
        "uniqueSourceIps": len(source_counts),
        "uniqueDestinationIps": len(destination_counts),
        "durationSeconds": duration,
        "captureStart": datetime.fromtimestamp(
            first_timestamp, timezone.utc
        ).isoformat() if first_timestamp is not None else None,
        "captureEnd": datetime.fromtimestamp(
            last_timestamp, timezone.utc
        ).isoformat() if last_timestamp is not None else None,
        "truncated": truncated,
        "analysisLimit": MAX_PACKETS,
        "protocols": [
            {"name": name, "count": count}
            for name, count in protocol_counts.most_common()
        ],
        "topSources": [
            {"ip": ip, "count": count}
            for ip, count in source_counts.most_common(10)
        ],
        "topDestinations": [
            {"ip": ip, "count": count}
            for ip, count in destination_counts.most_common(10)
        ],
        "trafficSeries": traffic_series,
        "recentPackets": list(reversed(recent_packets))
    }
