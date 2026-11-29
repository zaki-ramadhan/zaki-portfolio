import headAvatar from "@assets/images/me_face_only.webp";
import { useTranslation } from "react-i18next";
import RollingRole from "./RollingRole";
import FadeContent from "./animations/FadeContent";
import AnimatedContent from "./animations/AnimatedContent";
import ProtectedImage from "./ui/ProtectedImage";

const Badge = () => {
	const { t } = useTranslation();

	return (
		<span className="badge w-fit p-2 rounded-lg flex items-center gap-4">
			<FadeContent immediate scale={0.85} delay={0.08} duration={0.85}>
				<div className="avatar w-12 h-12 lg:w-10 lg:h-10 rounded-full overflow-hidden bg-additional scale-90 md:scale-100 shrink-0">
					<ProtectedImage
						src={headAvatar}
						alt="headAvatar"
						loading="eager"
						wrapperClassName="w-full h-full flex items-center justify-center rounded-full overflow-hidden"
						className="w-full h-full object-cover rounded-full"
					/>
				</div>
			</FadeContent>
			<div className="bio__wrp">
				<AnimatedContent immediate direction="horizontal" reverse distance={14} delay={0.18} duration={0.85}>
					<h2 className="text-base lg:text-lg">
						{t("helloCard.greeting")}
					</h2>
				</AnimatedContent>
				<AnimatedContent immediate distance={10} delay={0.28} duration={0.85}>
					<RollingRole className="text-secondary text-base" />
				</AnimatedContent>
			</div>
		</span>
	);
};

export default Badge;
