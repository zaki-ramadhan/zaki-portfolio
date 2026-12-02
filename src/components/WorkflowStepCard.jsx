/* eslint-disable react/prop-types */
import { Icon } from "@iconify-icon/react";
import { useTranslation } from "react-i18next";
import { useWorkflowHover } from "../hooks/useWorkflowHover";
import BorderHighlight from "./ui/BorderHighlight";
import { MobileZigzagConnector } from "./WorkflowMobileConnectors";

const WorkflowStepCard = ({ item, index, isLast = false }) => {
    const { t } = useTranslation();
    const { handleMouseMove, handleMouseLeave } = useWorkflowHover();
    const isAccent = index === 0 || index === 3;
    const isLeftCol = index % 2 === 0;
    const mobileCardWidthClass = `w-[92%] md:w-full ${isLeftCol ? "mr-auto" : "ml-auto"}`;

    return (
        <div className="relative flex flex-col md:block md:h-full">
            <div
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                style={{
                    transform: "perspective(900px) rotateX(var(--tilt-x, 0deg)) rotateY(var(--tilt-y, 0deg))",
                }}
                className={`group/step relative flex items-stretch gap-4 p-4 sm:p-5 rounded-3xl border overflow-hidden transition-all duration-300 ease-out md:h-full md:min-h-[9.5rem] ${mobileCardWidthClass} ${
                    isAccent
                        ? "bg-additional/[0.08] border-additional/25 hover:border-additional/40 hover:bg-additional/[0.11]"
                        : "bg-stone-900/45 border-white/10 hover:border-white/20 hover:bg-stone-900/65"
                }`}
            >
                <BorderHighlight groupClass="group-hover/step:opacity-100" size={200} />

                {/* Vertical Left Pill */}
                <div
                    className={`relative z-10 w-8 rounded-full flex items-center justify-center shrink-0 border ${
                        isAccent
                            ? "bg-additional text-stone-950 border-additional/50"
                            : "bg-stone-950/90 text-stone-300 border-white/10"
                    }`}
                >
                    <span className="-rotate-90 whitespace-nowrap text-sm font-medium tracking-wide">
                        {t(item.tagKey)}
                    </span>
                </div>

                {/* Card Content */}
                <div className="relative z-10 flex-1 flex flex-col justify-between gap-3 py-1 min-w-0">
                    <div className="flex items-center gap-3">
                        <div
                            className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 border ${
                                isAccent
                                    ? "bg-additional/15 border-additional/30 text-additional"
                                    : "bg-white/5 border-white/10 text-stone-200"
                            }`}
                        >
                            <Icon icon={item.icon} width="18" />
                        </div>
                        <h3 className="font-Archivo text-base sm:text-lg font-medium text-stone-100 group-hover/step:text-white transition-colors truncate">
                            {index + 1} - {t(item.titleKey)}
                        </h3>
                    </div>

                    <div
                        aria-hidden="true"
                        className="w-full h-px"
                        style={{
                            backgroundImage: isAccent
                                ? "repeating-linear-gradient(to right, rgba(196, 177, 172, 0.28) 0 5px, transparent 5px 10px)"
                                : "repeating-linear-gradient(to right, rgba(255, 255, 255, 0.14) 0 5px, transparent 5px 10px)",
                        }}
                    />

                    <p className="text-sm text-stone-400 leading-relaxed font-light">
                        {t(item.descKey)}
                    </p>
                </div>
            </div>

            {/* Dashed Gradient L-Connector (Desktop/Tablet Zigzag) */}
            {!isLast && (
                <div
                    aria-hidden="true"
                    className={`hidden md:block pointer-events-none absolute top-1/2 w-[calc(50%+1.75rem)] h-24 z-0 ${
                        isLeftCol ? "left-full" : "right-full"
                    }`}
                >
                    <svg
                        viewBox="0 0 200 84"
                        fill="none"
                        preserveAspectRatio="none"
                        className="w-full h-full overflow-visible"
                    >
                        <defs>
                            <linearGradient
                                id={`flow-grad-${index}`}
                                x1={isLeftCol ? "0%" : "100%"}
                                y1="0%"
                                x2={isLeftCol ? "100%" : "0%"}
                                y2="100%"
                            >
                                <stop offset="0%" stopColor="#c4b1ac" stopOpacity="0.18" />
                                <stop offset="55%" stopColor="#c4b1ac" stopOpacity="0.55" />
                                <stop offset="100%" stopColor="#ebe0dd" stopOpacity="0.95" />
                            </linearGradient>
                            <mask id={`flow-mask-${index}`}>
                                <path
                                    d={
                                        isLeftCol
                                            ? "M 0 6 L 176 6 Q 192 6 192 22 L 192 78"
                                            : "M 200 6 L 24 6 Q 8 6 8 22 L 8 78"
                                    }
                                    stroke="white"
                                    strokeWidth="4"
                                    strokeDasharray="6 6"
                                    strokeLinecap="round"
                                />
                            </mask>
                        </defs>
                        <path
                            d={
                                isLeftCol
                                    ? "M 0 6 L 176 6 Q 192 6 192 22 L 192 78"
                                    : "M 200 6 L 24 6 Q 8 6 8 22 L 8 78"
                            }
                            stroke="#c4b1ac"
                            strokeOpacity="0.16"
                            strokeWidth="2"
                            strokeDasharray="6 6"
                            strokeLinecap="round"
                        />
                        <path
                            d={
                                isLeftCol
                                    ? "M 0 6 L 176 6 Q 192 6 192 22 L 192 78"
                                    : "M 200 6 L 24 6 Q 8 6 8 22 L 8 78"
                            }
                            pathLength="100"
                            mask={`url(#flow-mask-${index})`}
                            stroke={`url(#flow-grad-${index})`}
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            className="animate-workflow-progress"
                            style={{ animationDelay: `${index * 0.45}s` }}
                        />
                    </svg>
                    <Icon
                        icon="solar:alt-arrow-down-bold"
                        width="16"
                        style={{ animationDelay: `${index * 0.45}s` }}
                        className={`absolute -bottom-1.5 text-additional/90 animate-workflow-arrow ${
                            isLeftCol ? "right-[calc(4%-8px)]" : "left-[calc(4%-8px)]"
                        }`}
                    />
                </div>
            )}

            {/* Mobile Connector */}
            {!isLast && (
                <MobileZigzagConnector index={index} isLeftCol={isLeftCol} />
            )}
        </div>
    );
};

export default WorkflowStepCard;
