import { defineQuery } from "next-sanity";

import {
  PROJECTS,
  type Project,
  type ProjectCategory,
  type ProjectTimelineItem,
} from "@/app/projects/projectsData";

import { sanityClient } from "./client";

const SANITY_PROJECTS_REVALIDATE_SECONDS = 300;

type SanityProjectRecord = {
  id?: string;
  slug?: string;
  title?: string;
  category?: string;
  location?: string;
  year?: string;
  cover?: string;
  images?: Array<string | null> | null;
  summary?: string;
  bedrooms?: number;
  bathrooms?: number;
  area?: string;
  mapUrl?: string;
  status?: string;
  scope?: string;
  drawings?: Array<string | null> | null;
  timeline?: ProjectTimelineItem[] | null;
  featured?: boolean;
  orderRank?: string;
  order?: number;
};

const projectsQuery = defineQuery(`
  *[_type == "project" && websiteVisible != false] | order(coalesce(orderRank, "zzzzzz") asc, coalesce(order, 100) asc, year desc, _createdAt desc) {
    "id": _id,
    "slug": slug.current,
    title,
    category,
    location,
    year,
    "cover": cover.asset->url,
    "images": coalesce(gallery[].asset->url, []),
    summary,
    bedrooms,
    bathrooms,
    area,
    mapUrl,
    status,
    scope,
    "drawings": coalesce(drawings[].asset->url, []),
    timeline[]{year, title},
    featured,
    orderRank,
    order
  }
`);

const sanityImageHost = "cdn.sanity.io";

type SanityImageTransform = {
  width: number;
  fit: "max";
  auto: "format";
  quality: number;
};

const projectImageTransform: SanityImageTransform = {
  width: 1920,
  fit: "max",
  auto: "format",
  quality: 78,
};

const drawingImageTransform: SanityImageTransform = {
  width: 1600,
  fit: "max",
  auto: "format",
  quality: 68,
};

function withSanityImageTransform(
  imageUrl: string,
  transform: SanityImageTransform,
): string {
  try {
    const url = new URL(imageUrl);

    if (url.hostname !== sanityImageHost) {
      return imageUrl;
    }

    url.searchParams.set("w", String(transform.width));
    url.searchParams.set("fit", transform.fit);
    url.searchParams.set("auto", transform.auto);
    url.searchParams.set("q", String(transform.quality));

    return url.toString();
  } catch {
    return imageUrl;
  }
}

function transformSanityImageList(
  imageUrls: Array<string | null> | null | undefined,
  transform: SanityImageTransform,
): string[] {
  return (imageUrls || [])
    .filter((imageUrl): imageUrl is string => Boolean(imageUrl))
    .map((imageUrl) => withSanityImageTransform(imageUrl, transform));
}

const categories = new Set<ProjectCategory>([
  "Residential",
  "Commercial",
  "Institutional",
  "Urban",
  "Hospitality",
]);

const localProjectTitleOverrides: Record<string, string> = {
  "project-03": "Urban Villa Amani",
  "project-04": "Axis Commercial Centre",
  "project-05": "Nuru Hospitality Retreat",
  "project-06": "Mji Mixed-Use Quarter",
  "project-07": "Hillcrest House",
  "project-08": "Umusozi Private Estate",
  "project-09": "Courtyard Urban Residence",
  "project-10": "Civic Learning Campus",
  "project-11": "Kigali Growth Framework",
  "project-12": "The Atrium Commercial Block",
  "project-15": "Urban Villa Lumen",
  "project-16": "Arcadia Business Hub",
  "project-17": "Kivu Grand Hospitality",
  "project-18": "Nexus Urban District",
  "project-19": "Ridgeview Residence",
  "project-20": "Terra Verde Estate",
  "project-21": "Skyline Urban Residence",
  "project-22": "Community Institutional Centre",
  "project-23": "Urban Access Masterplan",
  "project-24": "Gateway Retail Centre",
  "project-25": "Terraces Business Centre",
  "project-26": "Courtyard Commerce House",
  "project-27": "Horizon Retail Pavilion",
  "project-28": "Central Market Offices",
  "project-29": "Meridian Commercial House",
  "project-30": "Boulevard Business Centre",
  "project-31": "Canopy Retail Complex",
};

function withDistinctLocalTitle(project: Project): Project {
  const title = localProjectTitleOverrides[project.slug];
  return title ? { ...project, title } : project;
}

function toProject(record: SanityProjectRecord): Project | null {
  if (
    !record.id ||
    !record.slug ||
    !record.title ||
    !record.category ||
    !categories.has(record.category as ProjectCategory) ||
    !record.location ||
    !record.year ||
    !record.cover ||
    !record.summary
  ) {
    return null;
  }

  return {
    id: record.id,
    slug: record.slug,
    title: record.title,
    category: record.category as ProjectCategory,
    location: record.location,
    year: record.year,
    cover: withSanityImageTransform(record.cover, projectImageTransform),
    images: transformSanityImageList(record.images, projectImageTransform),
    summary: record.summary,
    bedrooms: record.bedrooms,
    bathrooms: record.bathrooms,
    area: record.area,
    mapUrl: record.mapUrl,
    status: record.status,
    scope: record.scope,
    drawings: transformSanityImageList(record.drawings, drawingImageTransform),
    timeline: record.timeline || undefined,
    featured: record.featured,
    orderRank: record.orderRank,
    order: record.order,
  };
}

async function getSanityProjects(): Promise<Project[]> {
  try {
    const records = await sanityClient.fetch<SanityProjectRecord[]>(
      projectsQuery,
      {},
      {
        cache: "force-cache",
        next: { revalidate: SANITY_PROJECTS_REVALIDATE_SECONDS },
      },
    );

    return records
      .map(toProject)
      .filter((project): project is Project => project !== null);
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("Sanity projects are temporarily unavailable.", error);
    }

    return [];
  }
}

export async function getAllProjects(): Promise<Project[]> {
  const localProjects = PROJECTS.map((project, index) => ({
    ...withDistinctLocalTitle(project),
    order: project.order ?? index + 1,
  }));
  const sanityProjects = await getSanityProjects();

  // Preserve all catalogue records; CMS replaces local records with the same slug.
  const source = [
    ...localProjects,
    ...sanityProjects,
  ];

  // CMS wins for the same slug. Prevent repeated titles when an old local
  // record uses a different slug to describe the very same project.
  const bySlug = new Map<string, Project>();
  for (const project of source) {
    const uniqueImages = Array.from(new Set([project.cover, ...project.images]));
    bySlug.set(project.slug, {
      ...project,
      images: uniqueImages,
    });
  }
  const seenTitles = new Set<string>();
  const sortedProjects = Array.from(bySlug.values()).reverse().filter((project) => {
    const key = project.title.trim().toLocaleLowerCase().replace(/\s+/g, " ");
    if (seenTitles.has(key)) return false;
    seenTitles.add(key);
    return true;
  }).reverse().sort((left, right) => {
    if (left.orderRank && right.orderRank) {
      const rankDifference = left.orderRank.localeCompare(right.orderRank);
      if (rankDifference !== 0) return rankDifference;
    } else if (left.orderRank) {
      return -1;
    } else if (right.orderRank) {
      return 1;
    }
    const orderDifference = (left.order ?? 100) - (right.order ?? 100);
    if (orderDifference !== 0) return orderDifference;
    return right.year.localeCompare(left.year);
  });
  // Image identity ignores CDN resizing parameters. Do not present an image as
  // evidence of multiple distinct projects. Ambiguous gallery assignments are
  // withheld, not deleted; original CMS records and files remain available.
  const imageKey = (src: string) => src.split(/[?#]/)[0];
  // Browser contact-sheet review (2026-11-28): different legacy filenames
  // display identical covers, or visibly the same architectural design.
  // Retain one representative while ownership is reviewed. Only suppress the
  // known legacy cover; a corrected CMS cover can restore the listing.
  const reviewedCoverPairs = [
    { primary: "project-01", primaryCover: "/p01-01.png", duplicate: "project-02", duplicateCover: "/p02-1.png" },
    { primary: "project-09", primaryCover: "/p09-1.png", duplicate: "project-14", duplicateCover: "/p14-1.png" },
    { primary: "project-03", primaryCover: "/p03-1.png", duplicate: "project-27", duplicateCover: "/p27-1.png", alternateView: true },
    { primary: "project-07", primaryCover: "/p07-1.png", duplicate: "project-08", duplicateCover: "/p08-1.jpg", alternateView: true },
    { primary: "project-25", primaryCover: "/p25-1.jpg", duplicate: "project-30", duplicateCover: "/project-030.jpg", alternateView: true },
  ];
  const heldSlugs = new Set<string>();
  const verifiedAlternateViews = new Map<string, string[]>();
  for (const pair of reviewedCoverPairs) {
    if (sortedProjects.some(p => p.slug === pair.primary && imageKey(p.cover) === pair.primaryCover)
        && sortedProjects.some(p => p.slug === pair.duplicate && imageKey(p.cover) === pair.duplicateCover)) {
      heldSlugs.add(pair.duplicate);
      if ("alternateView" in pair && pair.alternateView) {
        verifiedAlternateViews.set(pair.primary, [...(verifiedAlternateViews.get(pair.primary) || []), pair.duplicateCover]);
      }
    }
  }
  const seenCovers = new Set<string>();
  const uniqueProjects = sortedProjects.filter(project => {
    if (heldSlugs.has(project.slug)) return false;
    const key = imageKey(project.cover);
    if (seenCovers.has(key)) return false;
    seenCovers.add(key);
    return true;
  });
  const owners = new Map<string, Set<string>>();
  for (const project of uniqueProjects) {
    for (const src of [project.cover, ...project.images]) {
      const key = imageKey(src);
      const set = owners.get(key) || new Set<string>();
      set.add(project.slug);
      owners.set(key, set);
    }
  }
  return uniqueProjects.map(project => {
    const seen = new Set<string>([imageKey(project.cover)]);
    const images = project.images.filter(src => {
      const key = imageKey(src);
      if (seen.has(key)) return false;
      seen.add(key);
      // These legacy files are explicitly named for the VERDÉA project,
      // and were copied into the unrelated project-13 fallback gallery.
      if (project.slug === "project-01" && ["/p01-02.jpg", "/p01-03.jpg", "/chosen/verdea-2.png"].includes(key)) return true;
      return (owners.get(key)?.size ?? 0) <= 1;
    });
    const summary = project.slug === "project-01" && project.summary === "A residential design study focused on spatial clarity, proportion, privacy, and long-term architectural value."
      ? "A boutique hotel and residences concept exploring hospitality and residential design."
      : project.summary;
    return { ...project, summary, images: Array.from(new Set([project.cover, ...images, ...(verifiedAlternateViews.get(project.slug) || [])])) };
  });
}

export async function getFeaturedProjects(limit = 3): Promise<Project[]> {
  const projects = await getAllProjects();
  return projects.filter((project) => project.featured).slice(0, limit);
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const projects = await getAllProjects();
  return projects.find((project) => project.slug === slug) || null;
}