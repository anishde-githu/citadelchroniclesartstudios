import React, { useMemo, useState } from "react";
import { Check, Search, Sparkles } from "lucide-react";
import { CATEGORY_GROUPS, SERVICE_CATEGORIES } from "../data/categories.js";

export default function CategoryShowcase({ selectedId, onSelect }) {
  const [activeGroup, setActiveGroup] = useState("all");
  const [query, setQuery] = useState("");

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SERVICE_CATEGORIES.filter((cat) => {
      if (activeGroup !== "all" && cat.group !== activeGroup) return false;
      if (!q) return true;
      return (
        cat.name.toLowerCase().includes(q) ||
        cat.shortDesc.toLowerCase().includes(q) ||
        cat.tag.toLowerCase().includes(q)
      );
    });
  }, [activeGroup, query]);

  const groupedSections = useMemo(() => {
    const groupsToRender =
      activeGroup === "all"
        ? CATEGORY_GROUPS.filter((g) => g.id !== "all")
        : CATEGORY_GROUPS.filter((g) => g.id === activeGroup);

    return groupsToRender
      .map((group) => ({
        group,
        items: filteredCategories.filter((c) => c.group === group.id),
      }))
      .filter((sec) => sec.items.length > 0);
  }, [activeGroup, filteredCategories]);

  return (
    <div className="cco-showcase">
      <div className="cco-showcase-controls">
        <div className="cco-group-tabs" role="tablist" aria-label="Service disciplines">
          {CATEGORY_GROUPS.map((group) => (
            <button
              key={group.id}
              type="button"
              role="tab"
              aria-selected={activeGroup === group.id}
              className={`cco-group-tab ${activeGroup === group.id ? "is-active" : ""}`}
              onClick={() => setActiveGroup(group.id)}
            >
              {group.label}
            </button>
          ))}
        </div>

        <div className="cco-search-wrap">
          <Search size={15} className="cco-search-icon" aria-hidden="true" />
          <input
            type="text"
            className="cco-search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search a craft, medium, or service…"
            aria-label="Search service categories"
          />
          {query && (
            <button
              type="button"
              className="cco-search-clear"
              onClick={() => setQuery("")}
              aria-label="Clear search"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {groupedSections.length === 0 ? (
        <div className="cco-empty-state">
          <Sparkles size={20} style={{ color: "var(--cco-gold-2)", marginBottom: 8 }} />
          <p>No studio category matched “{query}”.</p>
          <button
            type="button"
            className="cco-btn cco-btn-ghost cco-btn-sm"
            onClick={() => {
              setQuery("");
              setActiveGroup("all");
            }}
          >
            Show all disciplines
          </button>
        </div>
      ) : (
        groupedSections.map(({ group, items }) => (
          <section key={group.id} className="cco-cat-section">
            <div className="cco-cat-section-head">
              {group.eyebrow && <div className="cco-cat-eyebrow">{group.eyebrow}</div>}
              <h2>{group.label}</h2>
              <p>{group.subtitle}</p>
            </div>

            <div className="cco-cat-grid">
              {items.map((cat) => {
                const isSelected = selectedId === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    className={`cco-cat-card ${isSelected ? "is-selected" : ""}`}
                    onClick={() => onSelect(cat)}
                    aria-pressed={isSelected}
                  >
                    <div className="cco-cat-media">
                      <img src={cat.image} alt={cat.name} loading="lazy" />
                      <span className="cco-cat-tag">{cat.tag}</span>
                      {isSelected && (
                        <span className="cco-cat-check" aria-label="Selected">
                          <Check size={14} strokeWidth={2.5} />
                        </span>
                      )}
                    </div>

                    <div className="cco-cat-body">
                      <h3>{cat.name}</h3>
                      <p>{cat.shortDesc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
