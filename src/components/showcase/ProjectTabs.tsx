// src/components/showcase/ProjectTabs.tsx
import React from 'react';
import { ExternalLink } from 'lucide-react';
import { SHOWCASE_PROJECTS } from '../../data/projects';
import { ProjectComprehensive } from '../../data/types';

export interface ExternalProjectTab {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  href: string;
  accentColor: string;
}

export const EXTERNAL_PROJECT_TABS: ExternalProjectTab[] = [
  {
    id: 'avery',
    badge: 'EXT // CAMPAIGN',
    title: 'AVERY (Full Campaign)',
    subtitle: 'VIDEO • BANNERS • MARKETING STRATEGY',
    href: 'https://avery.artificialcraft.space/',
    accentColor: '#5322FF',
  },
];

interface ProjectTabsProps {
  activeProjectId: string;
  onSelectProject: (project: ProjectComprehensive) => void;
}

const getTabLabel = (project: ProjectComprehensive): string => {
  if (project.id === 'puffy') {
    return 'PUFFY® (63s Dual-Engine 3D)';
  }
  if (project.id === 'chai-meritz-2611') {
    return 'Chai Communication (Joseon 2611)';
  }
  if (project.id === 'crabit-korea') {
    return 'Crabit Korea (3D Spatial)';
  }
  if (project.id === 'aniara') {
    return 'ANIARA (90s Claymation & 3D Orbital)';
  }
  return project.title;
};

export const ProjectTabs: React.FC<ProjectTabsProps> = ({
  activeProjectId,
  onSelectProject,
}) => {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5 mb-8">
      {SHOWCASE_PROJECTS.map((project, index) => {
        const isActive = project.id === activeProjectId;
        return (
          <button
            key={project.id}
            onClick={() => onSelectProject(project)}
            style={
              isActive
                ? {
                    boxShadow: `0 0 36px -14px color-mix(in srgb, ${project.themeColor} 14%, transparent)`,
                  }
                : undefined
            }
            className={`px-4 py-2.5 bg-[#111114]/80 border text-left transition-colors cursor-pointer flex items-center gap-3 ${
              isActive
                ? 'border-[#5322FF] text-[#F4F2EE]'
                : 'border-white/[0.10] text-[#F4F2EE]/55 hover:border-white/[0.26] hover:text-[#F4F2EE]'
            }`}
          >
            <span
              className={`type-telemetry-tag px-1.5 py-0.5 border ${
                isActive
                  ? 'border-[#5322FF] text-[#00E5FF] bg-[#5322FF]/15'
                  : 'border-white/[0.10] text-[#F4F2EE]/50 bg-[#070708]'
              }`}
            >
              0{index + 1} // {project.aspectRatio}
            </span>
            <div>
              <div className="text-xs font-display font-semibold tracking-wide text-[#F4F2EE]">
                {getTabLabel(project)}
              </div>
              <div className="type-telemetry-tag text-[10px] text-[#F4F2EE]/45">
                {project.categoryBadge}
              </div>
            </div>
          </button>
        );
      })}
      {EXTERNAL_PROJECT_TABS.map((tab) => (
        <a
          key={tab.id}
          href={tab.href}
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2.5 bg-[#111114]/80 border border-white/[0.10] text-[#F4F2EE]/55 hover:border-[#00E5FF] hover:text-[#F4F2EE] text-left transition-colors cursor-pointer flex items-center gap-3"
        >
          <span className="type-telemetry-tag px-1.5 py-0.5 border border-white/[0.10] text-[#F4F2EE]/60 bg-[#070708]">
            {tab.badge}
          </span>
          <div>
            <div className="text-xs font-display font-semibold tracking-wide flex items-center gap-1.5 text-[#F4F2EE]">
              <span>{tab.title}</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0 text-[#00E5FF]" />
            </div>
            <div className="type-telemetry-tag text-[10px] text-[#F4F2EE]/45">{tab.subtitle}</div>
          </div>
        </a>
      ))}
    </div>
  );
};
