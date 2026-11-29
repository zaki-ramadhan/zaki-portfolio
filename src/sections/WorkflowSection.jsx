import { useTranslation } from "react-i18next";
import { workflowSteps } from "@utils/workflowData";
import WorkflowStepCard from "@components/WorkflowStepCard";
import AnimatedContent from "@components/animations/AnimatedContent";

const STEP_PLACEMENTS = [
    "md:col-start-1 md:row-start-1",
    "md:col-start-2 md:row-start-2",
    "md:col-start-1 md:row-start-3",
    "md:col-start-2 md:row-start-4",
];

const WorkflowSection = () => {
    const { t } = useTranslation();

    return (
        <section id="workflow" className="container mx-auto py-4">
            <div className="flex flex-col w-full gap-6">
                <AnimatedContent direction="horizontal" reverse distance={24} className="flex items-center w-full">
                    <h2 className="heading text-nowrap text-3xl md:text-3xl lg:text-4xl ml-1">
                        {t("workflowSection.title")}
                    </h2>
                    <span className="inline w-full grow h-[0.05rem] bg-gradient-to-r from-stone-400 from-20% to-stone-200/0 ml-4" />
                </AnimatedContent>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 md:gap-y-12 md:gap-x-12 lg:gap-x-16 items-stretch">
                    {workflowSteps.map((item, idx) => (
                        <AnimatedContent
                            key={item.step}
                            delay={idx * 0.12}
                            distance={24}
                            className={STEP_PLACEMENTS[idx] || ""}
                        >
                            <WorkflowStepCard
                                item={item}
                                index={idx}
                                isLast={idx === workflowSteps.length - 1}
                            />
                        </AnimatedContent>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default WorkflowSection;
