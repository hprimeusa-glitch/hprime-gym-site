import Link from 'next/link';
import { allowlistPaths, isIndexable } from '@/lib/data/indexAllowlist';
import { appliances, hubRedirects, slugFromServiceSegment } from '@/lib/data/appliances';
import { brands } from '@/lib/data/brands';
import { cities } from '@/lib/data/cities';

/**
 * Links an indexable hub to the indexable pages that belong under it.
 *
 * The allowlist keeps some deep pages (city x service, brand x service) indexable
 * while their natural parents render `noindex, follow`. Google stops recrawling
 * long-standing noindex pages, so links that live only there stop passing. Each
 * kept page therefore gets a link from an indexable hub: the service, brand or
 * city page it belongs to, or /service-areas (and the home page) for city pages. The list follows the
 * generated allowlist, so it updates on every allowlist run.
 */

const applianceName = (segment: string) => {
  const slug = slugFromServiceSegment(segment);
  return appliances.find((a) => a.slug === slug)?.name ?? humanize(slug);
};
const brandName = (slug: string) =>
  brands.find((b) => `${b.slug}-repair` === slug)?.name ?? humanize(slug.replace(/-repair$/, ''));
const cityName = (slug: string) => cities.find((c) => c.slug === slug)?.name ?? humanize(slug);

function humanize(slug: string) {
  return slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function label(path: string): string {
  const m = path.match(/^(?:\/cities\/([^/]+))?(?:\/brands\/([^/]+))?(?:\/services\/([^/]+))?$/);
  if (!m) return path;
  const [, city, brand, service] = m;
  const what = [brand ? brandName(brand) : '', service ? applianceName(service) : ''].filter(Boolean).join(' ');
  const repair = what ? `${what} Repair` : 'Gym Equipment Repair';
  return city ? `${repair} in ${cityName(city)}` : repair;
}

function linksFor(path: string): string[] {
  let re: RegExp | null = null;
  let m: RegExpMatchArray | null;
  if ((m = path.match(/^\/services\/([^/]+)$/))) {
    // A consolidated hub (hubRedirects) also lists pages of the services merged into it,
    // since their own hub URL now redirects here. City and brand subpages keep the
    // `{slug}-repair` segment even when the hub itself moved (hubPathOverrides).
    const hub = slugFromServiceSegment(m[1]);
    const merged = Object.keys(hubRedirects).filter((k) => hubRedirects[k] === hub).map((k) => `${k}-repair`);
    const services = [`${hub}-repair`, ...merged].join('|');
    re = new RegExp(`^/(cities/[^/]+/)?(brands/[^/]+/)?services/(${services})$`);
  } else if ((m = path.match(/^\/brands\/([^/]+)$/))) {
    re = new RegExp(`^/(cities/[^/]+/)?brands/${m[1]}(/services/[^/]+)?$`);
  } else if ((m = path.match(/^\/cities\/([^/]+)$/))) {
    re = new RegExp(`^/cities/${m[1]}/.+$`);
  } else if (path === '/service-areas') {
    // City hubs plus city x service pages: the area hub is their natural second parent.
    re = /^\/cities\/.+$/;
  } else if (path === '/') {
    // Home page service-areas block: indexable city hubs.
    re = /^\/cities\/[^/]+$/;
  }
  if (!re) return [];
  // Service hubs themselves (/services/x) are never listed as related pages.
  return allowlistPaths.filter((p) => p !== path && !/^\/services\/[^/]+$/.test(p) && re!.test(p)).sort();
}

export default function IndexedRelatedLinks({ path, title }: { path: string; title?: string }) {
  if (!isIndexable(path)) return null;
  const links = linksFor(path);
  if (links.length === 0) return null;
  return (
    <section className="py-10 bg-white border-t border-gray-100">
      <div className="container mx-auto px-4 max-w-5xl">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">{title ?? 'Related pages'}</h2>
        <ul className="grid sm:grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-2 text-sm">
          {links.map((href) => (
            <li key={href}>
              <Link href={href} className="text-[#1B2A4A] hover:underline">
                {label(href)}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
