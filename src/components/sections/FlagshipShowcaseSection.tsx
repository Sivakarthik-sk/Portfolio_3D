import { FLAGSHIP_SHOWCASE } from '../../data/portfolio';
import { ScrollFrameCanvas } from '../scroll/ScrollFrameCanvas';

interface FlagshipShowcaseSectionProps {
  prefersReducedMotion: boolean;
}

export function FlagshipShowcaseSection({
  prefersReducedMotion,
}: FlagshipShowcaseSectionProps) {
  return (
    <section
      data-section="showcase"
      className="relative z-20 w-full bg-[#050608]"
    >
      <ScrollFrameCanvas
        frameCount={FLAGSHIP_SHOWCASE.frameCount}
        framePathTemplate={FLAGSHIP_SHOWCASE.framePathTemplate}
        beats={FLAGSHIP_SHOWCASE.beats}
        eyebrow={FLAGSHIP_SHOWCASE.eyebrow}
        title={FLAGSHIP_SHOWCASE.title}
        subtitle={FLAGSHIP_SHOWCASE.subtitle}
        prefersReducedMotion={prefersReducedMotion}
      />
    </section>
  );
}
