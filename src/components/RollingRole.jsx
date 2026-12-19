/* eslint-disable react/prop-types */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useTranslation } from "react-i18next";

// Shared tick store so all RollingRole instances stay synchronized
let tick = 0;
let intervalId = null;
const listeners = new Set();

const subscribe = (listener) => {
	listeners.add(listener);
	if (!intervalId) {
		intervalId = setInterval(() => {
			tick += 1;
			listeners.forEach((fn) => fn());
		}, 2600);
	}
	return () => {
		listeners.delete(listener);
		if (listeners.size === 0 && intervalId) {
			clearInterval(intervalId);
			intervalId = null;
		}
	};
};

const getSnapshot = () => tick;

const splitSharedAffixes = (roles) => {
	if (roles.length <= 1) {
		return { prefix: "", items: roles, suffix: "" };
	}

	const wordLists = roles.map((r) => String(r || "").trim().split(/\s+/).filter(Boolean));
	const minLen = Math.min(...wordLists.map((w) => w.length));
	if (minLen <= 1) {
		return { prefix: "", items: roles, suffix: "" };
	}

	let prefixLen = 0;
	while (
		prefixLen < minLen - 1 &&
		wordLists.every((w) => w[prefixLen] === wordLists[0][prefixLen])
	) {
		prefixLen += 1;
	}

	let suffixLen = 0;
	while (
		suffixLen < minLen - prefixLen - 1 &&
		wordLists.every(
			(w) => w[w.length - 1 - suffixLen] === wordLists[0][wordLists[0].length - 1 - suffixLen]
		)
	) {
		suffixLen += 1;
	}

	return {
		prefix: wordLists[0].slice(0, prefixLen).join(" "),
		items: wordLists.map((w) => w.slice(prefixLen, w.length - suffixLen).join(" ")),
		suffix: suffixLen > 0 ? wordLists[0].slice(wordLists[0].length - suffixLen).join(" ") : "",
	};
};

const RollingRole = ({ className = "text-secondary text-base" }) => {
	const { t } = useTranslation();
	const roles = t("header.roles", { returnObjects: true });
	const specialty = t("header.specialty");
	const { prefix, items, suffix } = useMemo(() => {
		const list = Array.isArray(roles) && roles.length > 0 ? roles : [specialty];
		return splitSharedAffixes(list);
	}, [roles, specialty]);

	const currentTick = useSyncExternalStore(subscribe, getSnapshot);
	const count = items.length;

	const [pos, setPos] = useState(() => (count > 1 ? currentTick % count : 0));
	const [disableTransition, setDisableTransition] = useState(false);
	const [activeWidth, setActiveWidth] = useState(null);
	const prevTickRef = useRef(currentTick);
	const itemRefs = useRef([]);

	useEffect(() => {
		if (count <= 1) {
			setPos(0);
			return;
		}
		if (prevTickRef.current === currentTick) return;
		prevTickRef.current = currentTick;

		const nextIdx = currentTick % count;
		if (nextIdx === 0) {
			setDisableTransition(false);
			setPos(count);
			const snapTimer = setTimeout(() => {
				setDisableTransition(true);
				setPos(0);
			}, 520);
			return () => clearTimeout(snapTimer);
		}

		setDisableTransition(false);
		setPos(nextIdx);
	}, [currentTick, count]);

	const trackItems = count > 1 ? [...items, items[0]] : items;

	useLayoutEffect(() => {
		const el = itemRefs.current[pos];
		if (!el) return;
		setActiveWidth(el.getBoundingClientRect().width);
	}, [pos, items]);

	return (
		<div className={`flex items-center gap-1 h-6 w-full min-w-0 ${className}`}>
			{prefix && <span className="leading-6 whitespace-nowrap shrink-0">{prefix}</span>}
			<div
				className="h-6 overflow-hidden min-w-0 transition-[width] duration-300 ease-out shrink"
				style={activeWidth ? { width: `${activeWidth}px` } : undefined}
			>
				<div
					className={`flex flex-col min-w-0 ${
						disableTransition ? "" : "transition-transform duration-500 ease-in-out"
					}`}
					style={{ transform: `translateY(-${pos * 24}px)` }}
				>
					{trackItems.map((rolePart, idx) => (
						<span
							key={idx}
							ref={(el) => {
								itemRefs.current[idx] = el;
							}}
							className="leading-6 h-6 w-max whitespace-nowrap block"
						>
							{rolePart}
						</span>
					))}
				</div>
			</div>
			{suffix && <span className="leading-6 whitespace-nowrap shrink-0">{suffix}</span>}
		</div>
	);
};

export default RollingRole;
