/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { useTranslation } from "react-i18next";
import { Icon } from "@iconify-icon/react";
import { db } from "../utils/firebase";
import { maskClientName, maskEmail, maskInlineEmails } from "../utils/privacy";

const ProjectFeedbackList = ({ project }) => {
	const { t } = useTranslation();
	const [items, setItems] = useState([]);
	const projectId = project?.id;
	const fallbackPreview = project?.testimonialPreview;

	useEffect(() => {
		if (!projectId) {
			setItems([]);
			return;
		}
		let cancelled = false;
		const loadTestimonials = async () => {
			try {
				const q = query(
					collection(db, "projects", projectId, "testimonials"),
					orderBy("createdAt", "desc")
				);
				const snap = await getDocs(q);
				if (cancelled) return;
				const list = snap.docs
					.map((d) => ({ id: d.id, ...d.data() }))
					.filter((item) => item.approved !== false);
				setItems(list);
			} catch {
				if (!cancelled) {
					setItems(fallbackPreview ? [fallbackPreview] : []);
				}
			}
		};
		loadTestimonials();
		return () => {
			cancelled = true;
		};
	}, [projectId, fallbackPreview]);

	if (items.length === 0) return null;

	return (
		<div className="space-y-2.5 pt-1">
			<h4 className="text-sm text-stone-300 font-semibold">
				{t("projectModal.clientFeedback")}
			</h4>
			<div className="space-y-3">
				{items.map((item, idx) => {
					const rating = Math.min(5, Math.max(1, Number(item.rating) || 5));
					const maskedEmail = maskEmail(item.email);
					return (
						<blockquote
							key={item.id || idx}
							className="border-l-2 border-additional/50 pl-3.5 py-0.5 space-y-1 text-sm"
						>
							<div className="flex items-center justify-between gap-2">
								<p className="font-medium text-stone-200 leading-snug">
									{maskClientName(item.name)}
								</p>
								<div className="flex items-center gap-1 text-amber-400/90 text-sm shrink-0">
									<Icon icon="solar:star-bold" width="14" />
									<span>{rating}/5</span>
								</div>
							</div>
							{maskedEmail && (
								<p className="text-sm text-stone-400">
									{maskedEmail}
								</p>
							)}
							<p className="text-stone-300 leading-relaxed whitespace-pre-line break-words pt-0.5">
								&ldquo;{maskInlineEmails(item.message)}&rdquo;
							</p>
						</blockquote>
					);
				})}
			</div>
		</div>
	);
};

export default ProjectFeedbackList;

