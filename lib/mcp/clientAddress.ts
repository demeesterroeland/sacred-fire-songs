import { isIPv4, isIPv6 } from 'node:net';

/**
 * Rate limit bucket of a client address. An IPv6 client usually has a whole /64 to pick addresses
 * from, so the /64 is the client; an IPv4-mapped address counts as its IPv4 address. A port is
 * ignored and anything that is not an address shares the bucket "unknown", so neither makes a new one.
 */
export function addressBucket(address: string): string {
  // A proxy may write [address]:port or ipv4:port; a link-local address may carry a %zone.
  const withoutPort = /^\[([^\]]+)\](?::\d+)?$/.exec(address)?.[1] ?? /^([\d.]+):\d+$/.exec(address)?.[1];
  const bare = (withoutPort ?? address).split('%')[0];
  if (isIPv4(bare)) return bare;
  if (!isIPv6(bare)) return 'unknown';

  // URL normalises: lower case, no leading zeros, a dotted IPv4 tail in hex.
  const [head, tail] = new URL(`http://[${bare}]`).hostname.slice(1, -1).split('::');
  const left = head ? head.split(':') : [];
  const right = tail ? tail.split(':') : [];
  const groups = [...left, ...Array<string>(8 - left.length - right.length).fill('0'), ...right];

  if (groups.slice(0, 5).every((group) => group === '0') && groups[5] === 'ffff') {
    return groups
      .slice(6)
      .map((group) => parseInt(group, 16))
      .flatMap((value) => [value >> 8, value & 255])
      .join('.');
  }
  return `${groups.slice(0, 4).join(':')}::/64`;
}
