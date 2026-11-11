import React from "react";

const suitSymbols = { spades: "\u2660", clubs: "\u2663", hearts: "\u2665", diamonds: "\u2666" };

const DeckCard = ({ card, hidden = false }) => {
  const isRed = card?.suit === "hearts" || card?.suit === "diamonds";
  const label = hidden ? "Hidden card" : card ? `${card.value} of ${card.suit}` : "Undealt card";
  return (
    <div className={`deck-card${hidden ? " hidden-card" : ""}${isRed ? " red-card" : ""}`} role="img" aria-label={label}>
      <span>{hidden ? "" : card?.value}</span>
      <strong aria-hidden="true">{hidden ? "?" : suitSymbols[card?.suit] ?? "-"}</strong>
      <span className="card-footer">{hidden ? "" : card?.value}</span>
    </div>
  );
};

export default DeckCard;