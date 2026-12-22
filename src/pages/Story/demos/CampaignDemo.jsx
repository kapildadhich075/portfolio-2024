import { useState } from "react";
import { Demo, Slider } from "./Demo";
import { rupees } from "./money";

const CLIENT_PAYS = 400000;
const FLAT_FEE = 120000;
const PER_VIDEO = 45000;
const SHARE = 0.1;

export default function CampaignDemo() {
  const [videos, setVideos] = useState(3);
  const [sales, setSales] = useState(800000);
  const second = videos * PER_VIDEO;
  const third = sales * SHARE;
  const profit = CLIENT_PAYS - FLAT_FEE - second - third;
  let answer = "Exactly nothing";
  if (profit > 0) answer = "Yes";
  if (profit < 0) answer = "No";

  return (
    <Demo label="Did the campaign make money?" how="Drag either one, and watch if the campaign still makes money." note="A made-up campaign. Three creators, three different deals.">
      <Slider
        label={`Creator two makes videos at ${rupees(PER_VIDEO)} each`}
        text={`${videos} ${videos === 1 ? "video" : "videos"}`}
        value={videos}
        min={1}
        max={6}
        onChange={(e) => setVideos(Number(e.target.value))}
      />
      <Slider
        label="Creator three gets 10% of what they sell"
        text={`${rupees(sales)} sold`}
        value={sales}
        min={0}
        max={2000000}
        step={50000}
        onChange={(e) => setSales(Number(e.target.value))}
      />
      <dl className="dm-sum">
        <div><dt>The client pays</dt><dd>{rupees(CLIENT_PAYS)}</dd></div>
        <div><dt>Creator one, flat fee</dt><dd>{rupees(-FLAT_FEE)}</dd></div>
        <div><dt>Creator two, per video</dt><dd>{rupees(-second)}</dd></div>
        <div><dt>Creator three, share of sales</dt><dd>{rupees(-third)}</dd></div>
      </dl>
      <p className="dm-answer" aria-live="polite">{answer}. <span>{profit === 0 ? "We broke even." : `${rupees(Math.abs(profit))} ${profit > 0 ? "made" : "lost"}.`}</span></p>
    </Demo>
  );
}
