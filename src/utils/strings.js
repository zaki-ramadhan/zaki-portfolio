export const getProjectTitle = (project, lang = "en") => {
    const isId = lang?.startsWith("id");
    return (
        (isId ? project?.name_id : project?.name_en) ||
        project?.name_en ||
        project?.name_id ||
        project?.name ||
        ""
    );
};
