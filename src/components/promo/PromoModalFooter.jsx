/* eslint-disable react/prop-types */
import { useTranslation } from "react-i18next";

const PromoModalFooter = ({
    steps,
    stepIndex,
    onPrev,
    onNext,
    onSelectStep,
}) => {
    const { t } = useTranslation();
    const totalSteps = steps.length;
    const isFirst = stepIndex === 0;
    const isLast = stepIndex === totalSteps - 1;

    return (
        <div className="px-6 py-4 border-t border-white/10 flex items-center justify-between gap-3">
            <button
                type="button"
                disabled={isFirst}
                onClick={onPrev}
                className={`px-4 py-2.5 rounded-xl border text-sm font-medium transition-all cursor-pointer ${
                    isFirst
                        ? "opacity-0 pointer-events-none border-transparent"
                        : "bg-white/5 hover:bg-white/10 border-white/10 text-stone-200 active:scale-95"
                }`}
            >
                {t("promoModal.previous")}
            </button>

            {totalSteps > 1 && (
                <div className="flex items-center gap-1.5" role="tablist" aria-label="Promo steps">
                    {steps.map((s, idx) => (
                        <button
                            key={s.id || idx}
                            type="button"
                            onClick={() => onSelectStep(idx)}
                            aria-label={`Step ${idx + 1}`}
                            aria-selected={idx === stepIndex}
                            className={`h-2 rounded-full transition-all cursor-pointer ${
                                idx === stepIndex
                                    ? "w-5 bg-additional"
                                    : "w-2 bg-stone-700 hover:bg-stone-500"
                            }`}
                        />
                    ))}
                </div>
            )}

            <button
                type="button"
                onClick={onNext}
                className="px-4 py-2.5 rounded-xl bg-additional text-stone-950 text-sm font-medium hover:opacity-90 active:scale-95 transition-all cursor-pointer"
            >
                {isLast ? t("promoModal.done") : t("promoModal.continue")}
            </button>
        </div>
    );
};

export default PromoModalFooter;

