/* eslint-disable react/prop-types */
import { Icon } from "@iconify-icon/react";

export const MobileZigzagConnector = ({ index, isLeftCol }) => {
	const d = isLeftCol
		? "M 79 0 L 79 20 Q 79 32 91 32 L 269 32 Q 281 32 281 44 L 281 62"
		: "M 281 0 L 281 20 Q 281 32 269 32 L 91 32 Q 79 32 79 44 L 79 62";
	const xStart = isLeftCol ? "22%" : "78%";
	const xEnd = isLeftCol ? "78%" : "22%";

	return (
		<div aria-hidden="true" className="md:hidden relative h-16 w-full pointer-events-none my-2.5">
			<svg viewBox="0 0 360 64" fill="none" preserveAspectRatio="none" className="w-full h-full overflow-visible">
				<defs>
					<linearGradient id={`flow-zz-${index}`} x1={xStart} y1="0%" x2={xEnd} y2="100%">
						<stop offset="0%" stopColor="#c4b1ac" stopOpacity="0.2" />
						<stop offset="55%" stopColor="#c4b1ac" stopOpacity="0.55" />
						<stop offset="100%" stopColor="#ebe0dd" stopOpacity="0.95" />
					</linearGradient>
					<mask id={`flow-zz-mask-${index}`}>
						<path
							d={d}
							stroke="white"
							strokeWidth="4"
							strokeDasharray="5 5"
							strokeLinecap="round"
						/>
					</mask>
				</defs>
				<path
					d={d}
					stroke="#c4b1ac"
					strokeOpacity="0.16"
					strokeWidth="1.8"
					strokeDasharray="5 5"
					strokeLinecap="round"
				/>
				<path
					d={d}
					pathLength="100"
					mask={`url(#flow-zz-mask-${index})`}
					stroke={`url(#flow-zz-${index})`}
					strokeWidth="2"
					strokeLinecap="round"
					className="animate-workflow-progress"
					style={{ animationDelay: `${index * 0.45}s` }}
				/>
			</svg>
			<Icon
				icon="solar:alt-arrow-down-bold"
				width="18"
				style={{ animationDelay: `${index * 0.45}s` }}
				className={`absolute -bottom-1.5 -translate-x-1/2 text-additional/90 animate-workflow-arrow ${
					isLeftCol ? "left-[78%]" : "left-[22%]"
				}`}
			/>
		</div>
	);
};
