import { useEffect, useRef } from "react";

const OVERLAY_KEY = "__backCloseOverlayId";
let nextOverlayId = 1;

/**
 * Integrates an overlay (modal, drawer, dialog) with browser history so pressing Back
 * closes the overlay instead of navigating away from the current route.
 * Preserves React Router history.state, handles React StrictMode, nested LIFO overlays,
 * and skips history.back() when closed via internal link or hash navigation.
 */
export const useBackToClose = (isOpen, onClose) => {
	const onCloseRef = useRef(onClose);
	onCloseRef.current = onClose;

	const pushedRef = useRef(false);
	const closedByPopstateRef = useRef(false);
	const suppressBackRef = useRef(false);
	const urlAtPushRef = useRef("");

	useEffect(() => {
		if (!isOpen) return;

		const id = nextOverlayId++;
		pushedRef.current = false;
		closedByPopstateRef.current = false;
		suppressBackRef.current = false;

		const pushTimer = setTimeout(() => {
			const currentState =
				window.history.state && typeof window.history.state === "object"
					? window.history.state
					: {};
			window.history.pushState({ ...currentState, [OVERLAY_KEY]: id }, "");
			pushedRef.current = true;
			urlAtPushRef.current = window.location.href;
		}, 0);

		const handlePopState = () => {
			if (!pushedRef.current) return;
			const activeId = window.history.state?.[OVERLAY_KEY];
			if (activeId !== id) {
				closedByPopstateRef.current = true;
				pushedRef.current = false;
				onCloseRef.current?.();
			}
		};

		window.addEventListener("popstate", handlePopState);

		return () => {
			clearTimeout(pushTimer);
			window.removeEventListener("popstate", handlePopState);

			if (
				pushedRef.current &&
				!closedByPopstateRef.current &&
				!suppressBackRef.current &&
				window.location.href === urlAtPushRef.current &&
				window.history.state?.[OVERLAY_KEY] === id
			) {
				pushedRef.current = false;
				window.history.back();
			} else {
				pushedRef.current = false;
			}
		};
	}, [isOpen]);

	return () => {
		suppressBackRef.current = true;
	};
};

