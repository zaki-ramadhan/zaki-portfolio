/* eslint-disable react/prop-types */
import { Icon } from "@iconify-icon/react";
import { useTranslation } from "react-i18next";

const ProjectListItem = ({ project, onDelete, onEdit, isEditing }) => {
    const { i18n } = useTranslation();
    const currentLang = i18n.language;
    const projectDesc = project[`desc_${currentLang}`] || project.desc_en || (project.desc?.startsWith('projectCard') ? '' : project.desc);

    return (
        <div className={`p-4 rounded-3xl group relative overflow-hidden transition-all border ${
            isEditing 
            ? 'bg-emerald-500/10 border-emerald-500/40 shadow-2xl shadow-emerald-500/10' 
            : 'bg-stone-900/40 border-white/5 hover:bg-stone-900/60 hover:border-white/10'
        } cursor-pointer`} onClick={() => onEdit(project)}>
            
            {/* Branding Indicator Bar (Pill Shape) */}
            <div className={`absolute left-0 top-1/4 bottom-1/4 w-1 bg-gradient-to-b ${project.colors?.bgColor || 'from-stone-700 to-stone-900'} opacity-40 group-hover:opacity-100 transition-all duration-500 rounded-r-full shadow-[0_0_10px_rgba(0,0,0,0.5)]`} />

            <div className="flex justify-between items-start mb-4 pl-2">
                <div className="flex-1 mr-2 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                        <h3 className={`font-bold text-lg transition-colors truncate ${isEditing ? 'text-emerald-400' : 'text-white group-hover:text-emerald-400'}`}>
                            {project.name}
                        </h3>
                        {!isEditing && <div className={`w-2 h-2 rounded-full bg-gradient-to-br ${project.colors?.bgColor || 'from-stone-500 to-stone-700'} ring-4 ring-white/5`} />}
                        {isEditing && <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-md animate-pulse font-black uppercase tracking-tighter shrink-0">Editing</span>}
                    </div>
                    <p className="text-stone-500 text-xs font-medium line-clamp-1">{projectDesc}</p>
                </div>
                <div className="flex gap-2">

                    <button 
                        onClick={(e) => { e.stopPropagation(); onDelete(project.id); }} 
                        className="w-10 h-10 flex items-center justify-center text-stone-600 hover:text-red-500 bg-stone-950/50 rounded-xl border border-white/5 active:scale-95 transition-all"
                    >
                        <Icon icon="mdi:trash-can-outline" width="20" />
                    </button>
                </div>
            </div>
            <div className="relative aspect-video rounded-2xl overflow-hidden mb-4 border border-white/5 bg-stone-950">
                <img 
                    src={project.preview} 
                    alt={project.name} 
                    className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-opacity duration-500" 
                    loading="lazy"
                />
            </div>
            <div className="flex justify-between items-center text-sm">
                <span className={`px-2 py-1 rounded-full font-medium ${project.is_published ? 'bg-emerald-500/10 text-emerald-500' : 'bg-yellow-500/10 text-yellow-500'}`}>
                    {project.is_published ? 'Published' : 'Draft'}
                </span>
                <span className="text-stone-600 font-mono">
                    {project.createdAt ? new Date(project.createdAt).toLocaleDateString() : 'N/A'}
                </span>
            </div>
        </div>
    );
};

export default ProjectListItem;
