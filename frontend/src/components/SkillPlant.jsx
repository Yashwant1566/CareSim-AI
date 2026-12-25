import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function plantHeight(score) {
  return 26 + score * 0.72;
}

export default function SkillPlant({ skill, score, index, reducedMotion }) {
  const plantRef = useRef(null);
  const stemRef = useRef(null);
  const leafRefs = useRef([]);
  const height = plantHeight(score ?? 0);
  const top = 152 - height;
  useLayoutEffect(() => {
    const root = plantRef.current;
    const stem = stemRef.current;
    if (!root || !stem) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) =>
        root.classList.toggle("plant-is-visible", entry.isIntersecting),
      { threshold: 0.25 },
    );
    observer.observe(root);
    if (reducedMotion) {
      gsap.set(stem, { strokeDashoffset: 0 });
      gsap.set(leafRefs.current.filter(Boolean), { scale: 1, autoAlpha: 1 });
      return () => observer.disconnect();
    }
    const length = stem.getTotalLength();
    gsap.set(stem, { strokeDasharray: length, strokeDashoffset: length });
    gsap.set(leafRefs.current.filter(Boolean), {
      scale: 0.2,
      autoAlpha: 0,
      transformOrigin: "0% 50%",
    });
    const timeline = gsap
      .timeline({
        scrollTrigger: { trigger: root, start: "top 83%", once: true },
      })
      .to(stem, {
        strokeDashoffset: 0,
        duration: 0.75,
        delay: index * 0.11,
        ease: "power2.out",
      })
      .to(
        leafRefs.current.filter(Boolean),
        {
          scale: 1,
          autoAlpha: 1,
          duration: 0.38,
          stagger: 0.13,
          ease: "back.out(1.4)",
        },
        "-=.2",
      );
    return () => {
      observer.disconnect();
      timeline.scrollTrigger?.kill();
      timeline.kill();
    };
  }, [index, reducedMotion]);

  return (
    <article className={`skill-plant-card plant-kind-${index}`} ref={plantRef}>
      <div className="plant-card-heading">
        <span className="plant-index">
          {String(index + 1).padStart(2, "0")}
        </span>
        <div>
          <h2>{skill.label}</h2>
          <p>{skill.note}</p>
        </div>
      </div>
      <div className="plant-visual">
        <svg
          viewBox="0 0 220 190"
          role="img"
          aria-label={`${skill.label}, practice growth ${score == null ? "not measured" : score + " percent"}`}
        >
          <path className="plant-ground" d="M28 166h164" />
          <path
            ref={stemRef}
            className="plant-stem"
            d={`M110 158 C${index % 2 ? 92 : 128} 123 ${index % 2 ? 122 : 97} ${top + 19} 110 ${top}`}
          />
          <path
            className="plant-leaf plant-leaf-left"
            ref={(node) => {
              leafRefs.current[0] = node;
            }}
            d={`M108 ${top + 48} C82 ${top + 44} 67 ${top + 25} 69 ${top + 13} C89 ${top + 11} 104 ${top + 26} 108 ${top + 48}Z`}
          />
          <path
            className="plant-leaf plant-leaf-right"
            ref={(node) => {
              leafRefs.current[1] = node;
            }}
            d={`M111 ${top + 24} C132 ${top + 19} 149 ${top + 5} 150 ${top - 7} C132 ${top - 12} 116 ${top + 3} 111 ${top + 24}Z`}
          />
          <path
            className="plant-vein"
            d={`M105 ${top + 43} 77 ${top + 20}m36 0 27-17`}
          />
          <path className="plant-pot" d="M81 160h58l-8 22H89l-8-22Z" />
          <path className="plant-pot-rim" d="M76 158h68v6H76z" />
        </svg>
        <span className="growth-orbit" aria-hidden="true" />
      </div>
      {score == null ? (
        <small>Awaiting practice</small>
      ) : (
        <div className="plant-value">
          <strong>{score}</strong>
          <span>/ 100</span>
          <div className="plant-progress-line">
            <i style={{ width: `${score}%` }} />
          </div>
        </div>
      )}
    </article>
  );
}
