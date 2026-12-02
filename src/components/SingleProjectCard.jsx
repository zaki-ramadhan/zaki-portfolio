/* eslint-disable react/prop-types */
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { Icon } from "@iconify-icon/react";
import TechIcons from "./TechIcon";
import ProjectPreviewStage from "./ui/ProjectPreviewStage";
import { getProjectTitle } from "../utils/strings";

const isLightHexColor = (hex = "") => {
	const clean = hex.replace("#", "");
	if (clean.length !== 6) return false;
	const r = parseInt(clean.slice(0, 2), 16);
	const g = parseInt(clean.slice(2, 4), 16);
	const b = parseInt(clean.slice(4, 6), 16);
	return (
		(0.299 * r +
			0.587 *
				g +
			0.114 *
				b) /
			255 >=
		0.55
	);
};

export const SingleProjectCard = ({
	project,
	is_image,
	className = "",
	onSelect,
	cardDelay = 0,
}) => {
	const { i18n } = useTranslation();
	const navigate = useNavigate();
	const {
		titleColor,
		bgColor,
		btnColor,
		customBgFrom,
		customBgTo,
		customTitleHex,
	} = project.colors || {};
	const hasCustomBg = Boolean(
		customBgFrom && customBgTo,
	);
	const isLightCard = hasCustomBg
		? isLightHexColor(
				customBgTo,
			)
		: titleColor ===
			"text-primary";
	const customBgStyle = hasCustomBg
		? {
				backgroundImage: `radial-gradient(at 100% -40%, ${customBgFrom}, ${customBgTo} 60%)`,
			}
		: undefined;
	const customTitleStyle = customTitleHex
		? { color: customTitleHex }
		: undefined;

	const currentLang = i18n.language;
	const projectName = getProjectTitle(
		project,
		currentLang,
	);
	const projectDesc =
		project[
			`desc_${currentLang}`
		] ||
		project.desc_en ||
		(project.desc?.startsWith(
			"projectCard",
		)
			? ""
			: project.desc);

	const totalImages =
		1 +
		(project.screenshots
			?.length ||
			0);

  return (
    <div
      key={project.id}
      onClick={() => onSelect?.(project)}
      className={`relative h-80 lg:h-100 w-full min-w-0 ${onSelect ? "cursor-pointer" : ""}`}
    >
      <div
        style={customBgStyle}
        className={`project-card group relative h-full w-full min-w-0 ${hasCustomBg ? "" : `bg-radial-[at_100%_-40%] ${bgColor} to-60%`} ${
          !is_image ? "p-5 sm:p-6" : ""
        } ${className} rounded-3xl md:rounded-4xl flex flex-col border border-additional/10 overflow-hidden`}
      >
        <ProjectPreviewStage
          preview={project.preview}
          screenshots={project.screenshots || []}
          alt={`${projectName} preview`}
          shadowHex={customBgFrom}
          cardDelay={cardDelay}
        />

				<div className="relative z-20 w-full h-fit pt-3">
					<div className="w-full title-status__wrp flex items-center justify-between gap-4">
						<span className="title-icon__wrp flex items-center gap-2 w-full min-w-0">
							<h1
								className={`${customTitleHex ? "" : titleColor} text-[25.5px] md:text-3xl font-Archivo max-w-full md:max-w-none overflow-hidden text-ellipsis whitespace-nowrap min-w-0`}
								style={{
									flexShrink: 1,
									...customTitleStyle,
								}}
							>
								{
									projectName
								}
							</h1>{" "}
							{(project.liveUrl ||
								project.link) && (
								<div
									className="flex items-center gap-1.5 shrink-0"
									onClick={(
										e,
									) =>
										e.stopPropagation()
									}
								>
									{project.link &&
										(() => {
											const isRepo =
												/github\.com|gitlab\.com|bitbucket\.org/i.test(
													project.link,
												) ||
												!project.is_published ||
												Boolean(
													project.liveUrl,
												);
											return (
												<a
													href={
														project.link
													}
													target="_blank"
													rel="noopener noreferrer"
													aria-label={
														isRepo
															? "Source Code (Repository)"
															: "Visit Live Website"
													}
												>
													<Icon
														icon={
															isRepo
																? "mdi:github"
																: "mi:arrow-up"
														}
														width="24"
														height="24"
														style={
															customTitleStyle
														}
														className={`${customTitleHex ? "" : titleColor} ${isRepo ? "" : "rotate-45"} scale-95 md:scale-100 p-1.5 ${btnColor} hover:bg-secondary/15 active:bg-secondary/25 active:scale-90 hover:ring hover:ring-secondary transition-all duration-100 rounded-full translate-y-0.5 cursor-pointer`}
													/>
												</a>
											);
										})()}
									{project.liveUrl && (
										<a
											href={
												project.liveUrl
											}
											target="_blank"
											rel="noopener noreferrer"
											aria-label="Visit Live Website"
										>
											<Icon
												icon="mi:arrow-up"
												width="24"
												height="24"
												style={
													customTitleStyle
												}
												className={`${customTitleHex ? "" : titleColor} rotate-45 scale-95 md:scale-100 p-1.5 ${btnColor} hover:bg-secondary/15 active:bg-secondary/25 active:scale-90 hover:ring hover:ring-secondary transition-all duration-100 rounded-full translate-y-0.5 cursor-pointer`}
											/>
										</a>
									)}
								</div>
							)}
						</span>
						{totalImages >
							1 && (
							<span
								style={
									customTitleHex
										? {
												color: customTitleHex,
												borderColor: `${customTitleHex}33`,
											}
										: undefined
								}
								className={`shrink-0 flex items-center gap-1.5 ${customTitleHex ? "" : titleColor} py-1 px-2.5 rounded-xl ${btnColor} text-sm ${customTitleHex ? "border" : `ring-[0.8px] ${titleColor === "text-primary" ? "ring-primary/20" : "ring-secondary/30"}`} select-none font-medium`}
							>
								<Icon
									icon="solar:gallery-bold"
									width="14"
								/>
								<span>
									{
										totalImages
									}
								</span>
							</span>
						)}
					</div>
					<p
						className={`${isLightCard ? "text-primary/70" : "text-secondary"} text-[17px] mt-1.5 w-full line-clamp-1`}
					>
						{
							projectDesc
						}
					</p>
				</div>

				{project.testimonialPreview && (
					<div
						onClick={() =>
							navigate(
								`/project/${project.id}`,
							)
						}
						className="absolute bottom-0 left-0 right-0 mx-3 mb-3 bg-black/60 backdrop-blur-md border border-white/10 rounded-2xl px-4 py-3 cursor-pointer hover:border-white/20 hover:bg-black/70 transition-all duration-300 z-20"
					>
						<div className="flex items-center gap-3">
							<div
								className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-sm font-medium shrink-0"
								style={{
									backgroundColor: project
										.testimonialPreview
										.avatarColor,
								}}
							>
								{
									project
										.testimonialPreview
										.initials
								}
							</div>
							<div className="flex-1 min-w-0">
								<div className="flex items-center justify-between gap-2">
									<p className="text-sm font-medium text-white truncate">
										{
											project
												.testimonialPreview
												.name
										}
									</p>
									<div className="flex items-center gap-0.5 shrink-0">
										{[
											1,
											2,
											3,
											4,
											5,
										].map(
											(
												s,
											) => (
												<Icon
													key={
														s
													}
													icon={
														s <=
														project
															.testimonialPreview
															.rating
															? "solar:star-bold"
															: "solar:star-linear"
													}
													width="11"
													className={
														s <=
														project
															.testimonialPreview
															.rating
															? "text-amber-400"
															: "text-stone-500"
													}
												/>
											),
										)}
										{project.testimonialCount >
											1 && (
											<span className="text-sm text-stone-400 font-medium ml-1">
												+
												{project.testimonialCount -
													1}
											</span>
										)}
									</div>
								</div>
								<p className="text-sm text-stone-400 truncate mt-0.5">
									&ldquo;
									{
										project
											.testimonialPreview
											.message
									}
									&rdquo;
								</p>
							</div>
						</div>
					</div>
				)}
			</div>

			<TechIcons
				projectTechs={
					project.techs
				}
				bg={
					bgColor
				}
				isLight={
					titleColor ===
					"text-primary"
				}
				cardDelay={
					cardDelay
				}
			/>
		</div>
	);
};

export default SingleProjectCard;
