import { useState } from 'react';
import { Activity, BookOpen, Briefcase } from 'lucide-react';
import { STARTING_FIELDS } from '../../config/fields';
import { FieldCategoryId } from '../../types/navigation';
import { OpportunityCategoryValue } from '../../types/opportunity';

export const HERO_COURTYARD_IMAGE =
  '/src/assets/images/campus_directory_photo_1797134814718.jpg';

const CATEGORY_IMAGE_MAP: Partial<
  Record<Exclude<FieldCategoryId, 'all'>, { src: string; alt: string }>
> = {
  'software-digital': {
    src: '/src/assets/images/software_digital_photo_1797134815408.jpg',
    alt: 'University students collaborating around laptops on code and data analysis in a sunlit campus workspace',
  },
  'hardware-engineering': {
    src: '/src/assets/images/hardware_engineering_photo_1797134815346.jpg',
    alt: 'Engineering students testing a wheeled robotics prototype, circuit board, and multimeter at a university workshop bench',
  },
  'civic-policy': {
    src: '/src/assets/images/civic_policy_photo_1797134815676.jpg',
    alt: 'Students gathered in an open-air campus pavilion engaged in a student civic policy dialogue and discussion',
  },
  'research-inquiry': {
    src: '/src/assets/images/research_inquiry_photo_1797134815601.jpg',
    alt: 'Undergraduate science students in lab coats examining specimens with a microscope and recording laboratory notes',
  },
  'design-storytelling': {
    src: '/src/assets/images/design_storytelling_photo_1797134816299.jpg',
    alt: 'Students in a campus studio reviewing printed documentary photographs, sketches, and a camera on a wooden table',
  },
};

interface FieldVisualBannerProps {
  category: FieldCategoryId | OpportunityCategoryValue | string;
  className?: string;
  aspectClassName?: string;
  badgeText?: string;
}

export function FieldVisualBanner({
  category,
  className = '',
  aspectClassName = 'aspect-[4/3]',
  badgeText,
}: FieldVisualBannerProps) {
  const [imageFailed, setImageFailed] = useState(false);

  const matchedField =
    category === 'all'
      ? null
      : STARTING_FIELDS.find((f) => f.id === category) ?? null;

  const fieldTitle =
    category === 'all'
      ? 'Fieldmark Directory'
      : matchedField?.title ?? 'Campus Field';

  const asset =
    category === 'all'
      ? {
          src: HERO_COURTYARD_IMAGE,
          alt: 'University students sitting on campus courtyard steps collaborating over notebooks and a laptop',
        }
      : CATEGORY_IMAGE_MAP[category as keyof typeof CATEGORY_IMAGE_MAP];

  const StudioFallbackIcon =
    category === 'campus-ventures'
      ? Briefcase
      : category === 'sports-physical'
        ? Activity
        : BookOpen;

  const isDarkStudioFallback =
    category === 'campus-ventures' || category === 'sports-physical';

  return (
    <div
      className={`relative overflow-hidden bg-[#E8EDF4] ${aspectClassName} ${className}`}
    >
      {asset && !imageFailed ? (
        <img
          src={asset.src}
          alt={asset.alt}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
          className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
        />
      ) : isDarkStudioFallback ? (
        <div className="relative flex h-full w-full flex-col justify-end bg-gradient-to-br from-[#111E33] via-[#162742] to-[#1E3A8A] p-5 sm:p-6 text-white">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-20 bg-[radial-gradient(#94A3B8_1px,transparent_1px)] [background-size:20px_20px]"
          />
          <div className="relative flex items-end justify-between gap-4">
            <div className="min-w-0">
              {matchedField && (
                <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#FDE68A]">
                  {matchedField.indexLabel} · {matchedField.group}
                </p>
              )}
              <p className="mt-1 truncate font-serif text-lg font-semibold text-white sm:text-xl">
                {fieldTitle}
              </p>
              {matchedField && (
                <p className="mt-1 line-clamp-1 text-xs text-white/75">
                  {matchedField.examples.join(' · ')}
                </p>
              )}
            </div>
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-[#FDE68A]">
              <StudioFallbackIcon className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
        </div>
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#E8EDF4] via-[#F4F6F9] to-[#D7DFEA] p-6 text-center">
          <StudioFallbackIcon
            className="h-7 w-7 text-[#1E3A8A]"
            aria-hidden="true"
          />
          <p className="mt-2 font-serif text-base font-semibold text-[#0F172A]">
            {fieldTitle}
          </p>
        </div>
      )}

      {badgeText && (
        <span className="absolute top-3 left-3 rounded-xl bg-[#111E33]/90 px-3 py-1 font-mono text-[11px] font-medium tracking-wide text-[#F4F6F9] backdrop-blur-xs">
          {badgeText}
        </span>
      )}
    </div>
  );
}
