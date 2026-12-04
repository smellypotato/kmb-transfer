import { useState } from "react";
import { Chevron } from "./Chevron.jsx";

export function Intro() {
  const [open, setOpen] = useState(false);

  return (
    <header className={open ? "intro is-open" : "intro"}>
      <h1>
        <button
          type="button"
          className="section-toggle"
          aria-expanded={open}
          aria-controls="intro-body"
          onClick={() => setOpen((current) => !current)}
        >
          <span>八達通及電子支付巴士轉乘計劃</span>
          <Chevron open={open} />
        </button>
      </h1>
      {open && (
        <div id="intro-body">
          <p>
            九巴的八達通及電子支付巴士轉乘計劃，為乘客提供第二程接駁巴士的車資折扣優惠，乘客以優惠車資接駁至目的地，更充份善用九巴龐大的巴士服務網絡。
          </p>
          <p>
            教學說明：在「主要路線」輸入要查閱的路線，然後按「搜尋」。結果會按乘車方向分開。「主要路線 (往 目的地) => 下一程」表示先乘搭該路線，再轉乘列出的路線；「上一程 => 主要路線 (往 目的地)」表示先乘搭列出的路線，再轉乘該主要路線。每列先顯示轉乘路線和目的地，展開後可看建議轉乘巴士站、車資優惠和轉乘時間。如果只想看指定的轉乘路線，可在「轉乘／轉乘自（可複選）」輸入，按 Enter 或逗號加入，可以加入多於一條。
          </p>
          <p>
            例子：乘客由油塘前往葵盛（東），首程乘搭33往荃灣西站。在「主要路線」輸入33，在「轉乘／轉乘自（可複選）」輸入38，然後按「搜尋」。打開「33 (往 荃灣西站) => 下一程」，展開「38 葵盛(東)」，建議轉乘巴士站為黃大仙轉車站-黃大仙廟，第二程可享減 $4.2 車資優惠。
          </p>
        </div>
      )}
    </header>
  );
}
