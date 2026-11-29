/* eslint-disable react/prop-types */
import { useSyncExternalStore } from "react";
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

const RollingRole = ({ className = "text-secondary text-base" }) => {
	const { t } = useTranslation();
	const roles = t("header.roles", { returnObjects: true });
	const roleList = Array.isArray(roles) && roles.length > 0 ? roles : [t("header.specialty")];
	const currentTick = useSyncExternalStore(subscribe, getSnapshot);
	const roleIndex = roleList.length > 1 ? currentTick % roleList.length : 0;

	return (
		<div className="h-6 overflow-hidden w-full min-w-0">
			<div
				className="flex flex-col transition-transform duration-500 ease-in-out min-w-0"
				style={{ transform: `translateY(-${roleIndex * 24}px)` }}
			>
				{roleList.map((role, idx) => (
					<span key={idx} className={`${className} leading-6 h-6 whitespace-nowrap truncate block`}>
						{role}
					</span>
				))}
			</div>
		</div>
	);
};

export default RollingRole;
