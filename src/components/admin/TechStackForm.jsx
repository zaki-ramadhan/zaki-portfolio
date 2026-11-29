/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { Icon } from "@iconify-icon/react";
import TechStackContentTab from "./tech/TechStackContentTab";
import TechStackDesignTab from "./tech/TechStackDesignTab";
import AdminFormSubmit from "./ui/AdminFormSubmit";
import { handleEnterNavigation } from "../../utils/formKeyboard";

const TechStackForm = ({
    formData,
    onInputChange,
    handleSubmit,
    uploading,
    setFormData,
    techStacks = [],
    showNotify,
}) => {
    const [localErrors, setLocalErrors] = useState({});
    const [activeTab, setActiveTab] = useState("content");
    const [keyInput, setKeyInput] = useState("");

    useEffect(() => {
        setActiveTab("content");
        if (formData.id) {
            let parsedKeys = [];
            if (Array.isArray(formData.searchKeys)) {
                parsedKeys = formData.searchKeys;
            } else if (typeof formData.searchKeys === "string") {
                parsedKeys = formData.searchKeys.split(",").map((k) => k.trim().toLowerCase()).filter(Boolean);
            }
            setFormData((prev) => ({ ...prev, searchKeys: parsedKeys }));
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [formData.id]);

    const categorySuggestions = Array.from(new Set(techStacks.map((t) => t.category).filter(Boolean)));
    const searchKeysList = Array.isArray(formData.searchKeys)
        ? formData.searchKeys
        : typeof formData.searchKeys === "string"
          ? formData.searchKeys.split(",").map((k) => k.trim().toLowerCase()).filter(Boolean)
          : [];

    const handleLocalSubmit = (e) => {
        e.preventDefault();
        const newErrors = {};
        if (!formData.name?.trim()) {
            newErrors.name = "Technology name is required";
        } else {
            const nameLower = formData.name.trim().toLowerCase();
            const isDuplicate = techStacks.some((tech) => {
                if (formData.id && tech.id === formData.id) return false;
                return tech.name?.trim().toLowerCase() === nameLower;
            });
            if (isDuplicate) newErrors.name = "This technology name already exists!";
        }
        if (!formData.category?.trim()) newErrors.category = "Category is required";

        if (Object.keys(newErrors).length > 0) {
            setLocalErrors(newErrors);
            setActiveTab("content");
            const firstMsg = newErrors.name || newErrors.category;
            if (firstMsg) showNotify?.(firstMsg, "error");
            setTimeout(() => setLocalErrors({}), 4000);
            return;
        }
        setLocalErrors({});
        handleSubmit(e);
    };

    const setColor = (val) => onInputChange({ target: { name: "color", value: val } });
    const historyColors = Array.from(
        new Set(
            [...techStacks]
                .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0))
                .map((t) => t.color)
                .filter(Boolean)
        )
    ).slice(0, 7);

    const handleKeyKeyDown = (e) => {
        if (e.key !== "Enter" && e.key !== ",") return;
        e.preventDefault();
        const trimmed = keyInput.trim().toLowerCase();
        if (!trimmed) return;
        if (!searchKeysList.includes(trimmed)) {
            setFormData((prev) => ({ ...prev, searchKeys: [...searchKeysList, trimmed] }));
        }
        setKeyInput("");
    };

    const removeSearchKey = (idx) => {
        setFormData((prev) => ({
            ...prev,
            searchKeys: searchKeysList.filter((_, i) => i !== idx),
        }));
    };

    return (
        <form onSubmit={handleLocalSubmit} onKeyDown={handleEnterNavigation} className="w-full min-w-0 max-w-full min-h-full flex flex-col">
            <div className="px-6 py-4 border-b border-white/5 bg-stone-900/30">
                <div className="flex p-1 bg-black/40 rounded-2xl w-full border border-white/5">
                    {[
                        { id: "content", icon: "solar:document-text-bold", label: "Content" },
                        { id: "design", icon: "solar:palette-bold", label: "Design" },
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 cursor-pointer ${
                                activeTab === tab.id
                                    ? "bg-stone-800 text-white shadow-lg ring-1 ring-white/10"
                                    : "text-stone-500 hover:text-stone-300"
                            }`}
                        >
                            <Icon icon={tab.icon} width="18" />
                            <span>{tab.label}</span>
                        </button>
                    ))}
                </div>
            </div>

            <div className="p-6 flex-1 space-y-6">
                {activeTab === "content" ? (
                    <TechStackContentTab
                        formData={formData}
                        onInputChange={onInputChange}
                        localErrors={localErrors}
                        categorySuggestions={categorySuggestions}
                        keyInput={keyInput}
                        setKeyInput={setKeyInput}
                        handleKeyKeyDown={handleKeyKeyDown}
                        searchKeysList={searchKeysList}
                        removeSearchKey={removeSearchKey}
                        showNotify={showNotify}
                    />
                ) : (
                    <TechStackDesignTab
                        formData={formData}
                        onInputChange={onInputChange}
                        setColor={setColor}
                        historyColors={historyColors}
                    />
                )}
            </div>

            <AdminFormSubmit uploading={uploading} label={formData.id ? "Update Tech" : "Add Tech"} />
        </form>
    );
};

export default TechStackForm;
