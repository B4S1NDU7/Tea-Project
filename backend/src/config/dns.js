import dns from 'node:dns';

export function configureDns() {
  if (process.env.DNS_SERVERS === undefined) return;
  const servers = process.env.DNS_SERVERS.split(',').map((server) => server.trim()).filter(Boolean);
  if (!servers.length) throw new Error('DNS_SERVERS must contain at least one DNS server address.');
  dns.setServers(servers);
}
