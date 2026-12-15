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
    title: '✨ AVERY (Full Campaign)',
    subtitle: 'VIDEO • BANNERS • MARKETING STRATEGY',
    href: 'https://avery.artificialcraft.space/',
    accentColor: '#A855F7',
  },
];

interface ProjectTabsProps {
  activeProjectId: string;
  onSelectProject: (project: ProjectComprehensive) => void;
}

const getTabLabel = (project: ProjectComprehensive): string => {
  if (project.id === 'puffy') {
    return '☁️ PUFFY® (63s Dual-Engine 3D)';
  }
  if (project.id === 'chai-meritz-2611') {
    return '🔥 Chai Communication (Joseon 2611)';
  }
  if (project.id === 'crabit-korea') {
    return '📱 Crabit Korea (3D Spatial)';
  }
  if (project.id === 'aniara') {
    return '🎬 ANIARA (90s Claymation & 3D Orbital)';
  }
  return project.title;
};

export const ProjectTabs: React.FC<ProjectTabsProps> = ({
  activeProjectId,
  onSelectProject,
}) => {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3 mb-8">
      {SHOWCASE_PROJECTS.map((project, index) => {
        const isActive = project.id === activeProjectId;
        return (
          <button
            key={project.id}
            onClick={() => onSelectProject(project)}
            style={{
              borderColor: isActive ? project.themeColor : undefined,
              boxShadow: isActive ? `0 0 24px ${project.themeColor}28` : undefined,
            }}
            className={`px-4 py-2.5 bg-[#0A0C14] border text-left transition-all font-mono cursor-pointer flex items-center gap-3 ${
              isActive
                ? 'text-white'
                : 'border-[#1F1F2E] text-[#8A8FA3] hover:border-slate-500 hover:text-white'
            }`}
          >
            <span
              className="text-[10px] font-bold px-1.5 py-0.5 border"
              style={{
                color: project.themeColor,
                borderColor: `${project.themeColor}55`,
                backgroundColor: `${project.themeColor}14`,
              }}
            >
              0{index + 1} // {project.aspectRatio}
            </span>
            <div>
              <div className="text-xs font-bold tracking-wide">{getTabLabel(project)}</div>
              <div className="text-[10px] text-[#8A8FA3]">{project.categoryBadge}</div>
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
          className="px-4 py-2.5 bg-[#0A0C14] border border-[#1F1F2E] text-[#8A8FA3] hover:border-slate-500 hover:text-white text-left transition-all font-mono cursor-pointer flex items-center gap-3"
        >
          <span
            className="text-[10px] font-bold px-1.5 py-0.5 border"
            style={{
              color: tab.accentColor,
              borderColor: `${tab.accentColor}55`,
              backgroundColor: `${tab.accentColor}14`,
            }}
          >
            {tab.badge}
          </span>
          <div>
            <div className="text-xs font-bold tracking-wide flex items-center gap-1.5">
              <span>{tab.title}</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-70" />
            </div>
            <div className="text-[10px] text-[#8A8FA3]">{tab.subtitle}</div>
          </div>
        </a>
      ))}
    </div>
  );
};
