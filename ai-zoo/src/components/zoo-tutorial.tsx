import { ArrowLeft, ArrowRight, Check, Flag, Gamepad2, X } from "lucide-react";
import PixelAvatar from "./pixel-avatar";

const missions = [
  { title: "Chọn nơi khám phá", detail: "Bấm một trong bốn thẻ khu làm việc phía trên bản đồ. Mỗi khu là một đội AI với nhiệm vụ riêng.", action: "Tìm khu làm việc" },
  { title: "Làm quen một người bạn", detail: "Bấm vào một con vật trên bản đồ để mở hồ sơ. Bạn cũng có thể chọn trong danh sách Thành viên.", action: "Mở danh sách thành viên" },
  { title: "Giao nhiệm vụ đầu tiên", detail: "Trong hồ sơ, xem nhiệm vụ và nhật ký, rồi bấm Chạy thử nhiệm vụ. Đây chỉ là mô phỏng, không tốn phí AI.", action: "Mở lại hồ sơ" },
];

export function TutorialWelcome({ onStart, onSkip }: { onStart: () => void; onSkip: () => void }) {
  return <div className="tutorial-welcome">
    <div className="modal-heading"><span className="tutorial-tag"><Gamepad2 size={16} /> CHƠI THỬ AI ZOO</span><button className="icon-button" aria-label="Bỏ qua hướng dẫn" onClick={onSkip}><X size={20} /></button></div>
    <div className="tutorial-animals"><PixelAvatar species="fox" size={80} /><PixelAvatar species="bear" size={104} /><PixelAvatar species="penguin" size={72} /></div>
    <span className="eyebrow">CHÀO HUY, NGƯỜI QUẢN VƯỜN MỚI!</span>
    <h2>Biệt đội tí hon đang chờ bạn.</h2>
    <p className="modal-intro">Mỗi con vật là một trợ lý AI. Cùng hoàn thành 3 nhiệm vụ nhỏ để biết cách khám phá, xem hồ sơ và giao việc nhé.</p>
    <ol className="tutorial-quests">{missions.map((m, i) => <li key={m.title}><span>{i + 1}</span>{m.title}</li>)}</ol>
    <p className="tutorial-demo">Đây là sân chơi mô phỏng. Không cần tài khoản hay khóa API, không chạy AI thật và không phát sinh chi phí AI.</p>
    <button className="button primary guide-cta" onClick={onStart}>Bắt đầu chuyến khám phá <ArrowRight size={16} /></button>
    <button className="text-button tutorial-skip" onClick={onSkip}>Bỏ qua, tôi tự khám phá</button>
  </div>;
}

export function TutorialComplete({ onFinish }: { onFinish: () => void }) {
  return <div className="tutorial-welcome">
    <div className="tutorial-celebration"><Flag size={32} /><PixelAvatar species="fox" size={92} /><Check size={32} /></div>
    <span className="eyebrow">3/3 NHIỆM VỤ ĐÃ HOÀN THÀNH</span>
    <h2>Bạn đã sẵn sàng quản vườn!</h2>
    <p className="modal-intro">Bạn vừa chọn khu làm việc, gặp một thành viên và tạo nhiệm vụ thử. Mở nhật ký trong hồ sơ để xem sự kiện vừa xuất hiện.</p>
    <p className="tutorial-demo">Tiếp theo: dùng +/− để thu phóng, kéo bản đồ để di chuyển, hoặc thử các trạng thái trong Tạo sự kiện. Có thể chơi lại hướng dẫn bất cứ lúc nào trong Cẩm nang.</p>
    <button className="button primary guide-cta" onClick={onFinish}>Vào vườn thú <ArrowRight size={16} /></button>
  </div>;
}

export function TutorialMission({ step, onSkip, onBack, onAssist }: { step: 1 | 2 | 3; onSkip: () => void; onBack: () => void; onAssist: () => void }) {
  const mission = missions[step - 1];
  return <section className="tutorial-mission" aria-label="Hướng dẫn người mới">
    <div className="tutorial-mission-top"><span><Flag size={14} /> NHIỆM VỤ {step}/3</span><button className="icon-button" aria-label="Kết thúc hướng dẫn" onClick={onSkip}><X size={16} /></button></div>
    <div className="tutorial-progress" aria-label={`Đã hoàn thành ${step - 1} trên 3 nhiệm vụ`}>{missions.map((m, i) => <i key={m.title} className={i < step ? "active" : ""} />)}</div>
    <div key={step} aria-live="polite"><h3>{mission.title}</h3><p>{mission.detail}</p></div>
    <div className="tutorial-mission-actions">{step > 1 && <button className="icon-button" aria-label="Quay lại nhiệm vụ trước" onClick={onBack}><ArrowLeft size={16} /></button>}<button className="button primary" onClick={onAssist}>{mission.action} <ArrowRight size={14} /></button></div>
  </section>;
}
