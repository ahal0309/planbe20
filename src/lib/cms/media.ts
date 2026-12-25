export const GALLERY_CATEGORIES = [
  "All",
  "Residential",
  "Commercial",
  "Interior",
  "3d Visualisation",
  "Videos",
  "Walkthrough",
] as const;

export function getYouTubeId(url: string): string | null {
  if (!url) return null;
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match?.[1]) return match[1];
  }
  return null;
}

export function getYouTubeEmbedUrl(url: string): string | null {
  const id = getYouTubeId(url);
  if (!id) return null;
  // modeste branding & no related videos from other channels
  return `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&iv_load_policy=3`;
}

export function isVideoUrl(url: string): boolean {
  if (!url) return false;
  if (getYouTubeId(url)) return true;
  return /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(url);
}
