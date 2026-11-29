/* eslint-disable react/prop-types */
import { motion, useReducedMotion } from "motion/react";
import TechLogo from "./TechLogo";

const EASE_CALM = [0.33, 1, 0.68, 1];

const TechIcon = ({ projectTechs = [], cardDelay = 0 }) => {
	const shouldReduceMotion = useReducedMotion();

	if (!projectTechs || projectTechs.length === 0) return null;

	const dockDelay = cardDelay + 0.16;
	const dockClass =
		"px-2.5 py-2.5 flex flex-col items-center gap-2.5 rounded-l-2xl rounded-r-none bg-stone-900/90 backdrop-blur-md border-y border-l border-white/15 absolute right-0 top-1/2 -translate-y-1/2 z-30";

	if (shouldReduceMotion) {
		return (
			<div id="technologies" className={dockClass}>
				{projectTechs.map((item, index) => (
					<span key={index} className="inline-flex items-center justify-center shrink-0">
						<TechLogo
							icon={item.icon}
							variant="dark"
							className="w-[22px] h-[22px]"
							style={{ color: item.color || "inherit" }}
						/>
					</span>
				))}
			</div>
		);
	}

	return (
		<motion.div
			id="technologies"
			initial={{ opacity: 0, x: 24 }}
			whileInView={{ opacity: 1, x: 0 }}
			viewport={{ once: false, amount: 0.1 }}
			transition={{ duration: 1.0, delay: dockDelay, ease: EASE_CALM }}
			className={dockClass}
		>
			{projectTechs.map((item, index) => (
				<motion.span
					key={index}
					initial={{ opacity: 0, scale: 0.75, x: 8 }}
					whileInView={{ opacity: 1, scale: 1, x: 0 }}
					viewport={{ once: false, amount: 0.1 }}
					transition={{
						duration: 0.65,
						delay: dockDelay + 0.1 + index * 0.07,
						ease: EASE_CALM,
					}}
					className="inline-flex items-center justify-center shrink-0"
				>
					<TechLogo
						icon={item.icon}
						variant="dark"
						className="w-[22px] h-[22px]"
						style={{ color: item.color || "inherit" }}
					/>
				</motion.span>
			))}
		</motion.div>
	);
};

export default TechIcon;
