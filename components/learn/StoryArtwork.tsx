import { ResilientImage } from "@/components/ui/ResilientImage";

// Each sheet contains two columns and four rows. Match by slug so editor
// reordering and archiving never change which illustration belongs to a story.
const sheets = [
  {
    url: "/biblical-figures.webp",
    slugs: ["abraham", "moses", "david", "esther", "ruth", "daniel", "joseph", "noah"],
  },
  {
    url: "/kingdom-messengers.webp",
    slugs: ["gladys-aylward", "billy-graham", "corrie-ten-boom", "hudson-taylor", "william-tyndale", "john-wesley", "amy-carmichael", "john-bunyan"],
  },
];

export function StoryArtwork({ slug, src }: { slug: string; src?: string }) {
  const sheet = sheets.find(({ slugs }) => slugs.includes(slug));
  if (src || !sheet) {
    return <ResilientImage key={src} src={src || "/valley-at-dawn.webp"} fallbackSrc="/valley-at-dawn.webp" alt="" className="absolute inset-0 h-full w-full object-cover" />;
  }
  const tile = sheet.slugs.indexOf(slug);
  return (
    <span aria-hidden="true" className="absolute inset-0 overflow-hidden">
      <span
        className="absolute top-1/2 left-1/2 aspect-[2/1] w-full -translate-1/2 scale-[1.02] bg-no-repeat"
        style={{
          backgroundImage: `url(${sheet.url})`,
          backgroundSize: "200% 400%",
          backgroundPosition: `${(tile % 2) * 100}% ${Math.floor(tile / 2) * 100 / 3}%`,
        }}
      />
    </span>
  );
}
