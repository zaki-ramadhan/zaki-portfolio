import { useState, useEffect, useRef } from "react";
import { fetchGitHubRepoCreatedDate, formatProjectDate, parseGitHubRepoUrl } from "../../utils/projectDates";

export const useGitHubDateSync = ({ formData, onInputChange, showNotify }) => {
    const isAlreadySynced = Boolean(
        formData.dateSynced &&
        formData.link &&
        (!formData.dateSyncedLink || formData.dateSyncedLink === formData.link) &&
        (!formData.dateSyncedDate || formData.dateSyncedDate === formData.projectDate)
    );
    const [dateSyncStatus, setDateSyncStatus] = useState(isAlreadySynced ? "synced" : "idle");
    const prevLinkRef = useRef(formData.link || "");
    const hasGitHubRepo = Boolean(parseGitHubRepoUrl(formData.link));

    const runGitHubDateSync = async ({ silent = false } = {}) => {
        if (dateSyncStatus === "loading") return;
        setDateSyncStatus("loading");
        try {
            const createdDate = await fetchGitHubRepoCreatedDate(formData.link, { force: !silent });
            onInputChange({ target: { name: "projectDate", value: createdDate } });
            onInputChange({ target: { name: "dateSynced", value: true } });
            onInputChange({ target: { name: "dateSyncedLink", value: formData.link || "" } });
            onInputChange({ target: { name: "dateSyncedDate", value: createdDate } });
            setDateSyncStatus("synced");
            if (!silent) showNotify?.(`Project date synced from GitHub (${formatProjectDate(createdDate)})`);
        } catch (err) {
            const msg = err?.message || "Failed to fetch GitHub repo date";
            onInputChange({ target: { name: "dateSynced", value: false } });
            setDateSyncStatus("error");
            if (!silent) showNotify?.(msg, "error");
        }
    };

    useEffect(() => {
        setDateSyncStatus(isAlreadySynced ? "synced" : "idle");
        prevLinkRef.current = formData.link || "";
    }, [formData.id, isAlreadySynced, formData.link]);

    useEffect(() => {
        if (isAlreadySynced || !hasGitHubRepo || !formData.projectDate) return;
        let cancelled = false;
        fetchGitHubRepoCreatedDate(formData.link)
            .then((createdDate) => {
                if (cancelled || createdDate !== formData.projectDate) return;
                onInputChange({ target: { name: "dateSynced", value: true } });
                onInputChange({ target: { name: "dateSyncedLink", value: formData.link || "" } });
                onInputChange({ target: { name: "dateSyncedDate", value: createdDate } });
                setDateSyncStatus("synced");
            })
            .catch(() => {});
        return () => {
            cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [formData.id, formData.link, formData.projectDate, isAlreadySynced, hasGitHubRepo]);

    useEffect(() => {
        const currentLink = formData.link || "";
        if (currentLink === prevLinkRef.current) return;
        prevLinkRef.current = currentLink;

        if (formData.dateSynced && formData.dateSyncedLink === currentLink) return;

        if (!parseGitHubRepoUrl(currentLink)) {
            setDateSyncStatus("idle");
            if (formData.dateSynced) {
                onInputChange({ target: { name: "dateSynced", value: false } });
            }
            return;
        }

        const timer = setTimeout(() => {
            runGitHubDateSync({ silent: true });
        }, 650);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [formData.link]);

    const handleManualDateChange = (val) => {
        const matchesSynced = Boolean(
            val &&
            formData.dateSyncedDate &&
            val === formData.dateSyncedDate &&
            (!formData.dateSyncedLink || formData.dateSyncedLink === formData.link)
        );
        onInputChange({ target: { name: "projectDate", value: val } });
        onInputChange({ target: { name: "dateSynced", value: matchesSynced } });
        setDateSyncStatus(matchesSynced ? "synced" : "idle");
    };

    return {
        dateSyncStatus,
        hasGitHubRepo,
        runGitHubDateSync,
        handleManualDateChange,
    };
};

