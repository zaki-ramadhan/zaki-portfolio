/* eslint-disable react/prop-types */
import { Link } from "react-router-dom";

const VIEW_HOME_HASH = {
    projects: "projects",
    certificates: "certificates",
    tech_stack: "tech-stack",
    experiences: "about",
};

const ViewOnHomeLink = ({ view, children, className = "" }) => {
    const hash = VIEW_HOME_HASH[view];
    if (hash === undefined) return children;

    const to = hash ? `/#${hash}` : "/";

    return (
        <Link
            to={to}
            className={`group inline-flex items-center gap-1.5 w-fit transition-colors hover:text-white ${className}`}
        >
            <span>{children}</span>
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="w-[17px] h-[17px] text-white group-hover:text-additional group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0"
            >
                <path d="M7 17L17 7" />
                <path d="M8 7h9v9" />
            </svg>
        </Link>
    );
};

export default ViewOnHomeLink;
