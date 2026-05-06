import React, { useMemo, useState } from "react";
import {
  Sparkles,
  Clipboard,
  ShieldCheck,
  Image,
  LayoutTemplate,
  FileCheck2,
  Rocket,
  Wand2,
  AlertTriangle,
} from "lucide-react";

const stages = [
  {
    id: "brief",
    title: "01. 공모전 브리프 해석",
    goal: "공모전 요강을 보고 주제, 심사 기준, 주의사항을 정리합니다.",
    icon: FileCheck2,
    prompt: `너는 시각디자인 공모전 전략가다. 아래 공모전 요강을 분석해서
1) 핵심 주제
2) 심사위원이 중요하게 볼 포인트
3) 타깃 사용자
4) 금지/주의 조건
5) 포스터 콘셉트 방향 3개
로 정리해줘.

[공모전 요강 붙여넣기]`,
  },
  {
    id: "idea",
    title: "02. 아이디어 브레인스토밍",
    goal: "실무형, 창의형, 대안형 아이디어를 여러 개 뽑습니다.",
    icon: Sparkles,
    prompt: `공모전 주제는 [주제]다. 시각디자인 포스터 아이디어를
실무형 3개, 창의형 3개, 대안형 3개로 제안해줘.

각 아이디어마다
- 한 줄 콘셉트
- 메인 비주얼
- 카피 문장
- 컬러 방향
- 차별점
을 표로 정리해줘.`,
  },
  {
    id: "moodboard",
    title: "03. Midjourney 무드보드 생성",
    goal: "최종 포스터 전에 분위기, 색감, 구도 참고 이미지를 만듭니다.",
    icon: Image,
    prompt: `[주제]를 위한 시각디자인 공모전 포스터 무드보드.
Keywords: [핵심 키워드 3개]
Style: editorial poster design, strong typography hierarchy, symbolic visual metaphor, clean composition
Color: [컬러 팔레트]
Mood: [감정 키워드]
Composition: central object, negative space, dramatic lighting
Avoid: famous characters, brand logos, real people likeness, copyrighted style imitation
--ar 3:4 --style raw --v 6`,
  },
  {
    id: "canva",
    title: "04. Canva 템플릿 수정",
    goal: "Canva에서 이미지, 글자, 로고, QR코드 등을 배치합니다.",
    icon: LayoutTemplate,
    prompt: `Canva에서 사용할 포스터 레이아웃을 설계해줘.

조건:
- 사이즈: [A2/A3/인스타/공모전 지정 사이즈]
- 메인 카피: [문구]
- 서브 카피: [문구]
- 이미지 위치: [상단/중앙/하단]
- 정보 영역: 로고, 주최, 기간, QR 코드 배치
- 스타일: [미니멀/강렬/실험적/공공 캠페인]

텍스트 계층, 여백, 정렬 기준까지 알려줘.`,
  },
  {
    id: "final",
    title: "05. 최종 포스터 검수",
    goal: "제출 전에 메시지, 타이포그래피, 규격, 저작권 위험을 확인합니다.",
    icon: Wand2,
    prompt: `아래 포스터 기획을 기준으로 최종 검수해줘.

1) 메시지가 3초 안에 이해되는가?
2) 메인 비주얼과 카피가 연결되는가?
3) 타이포그래피 위계가 명확한가?
4) 공모전 규격을 지켰는가?
5) AI 사용 흔적이 과하게 보이는가?
6) 저작권·초상권 위험 요소가 있는가?

[포스터 설명 또는 이미지 분석 내용]`,
  },
  {
    id: "submit",
    title: "06. 제출 패키징",
    goal: "작품 설명문, AI 활용 내역, 제출 파일명을 정리합니다.",
    icon: Rocket,
    prompt: `공모전 제출용 작품 설명을 작성해줘.

작품명: [작품명]
주제: [주제]
핵심 콘셉트: [콘셉트]
사용한 AI 도구: ChatGPT, Midjourney, Canva
디자이너가 직접 수행한 작업: 기획, 선별, 편집, 타이포그래피, 최종 보정

300자 설명문과 700자 설명문 두 가지로 작성해줘.`,
  },
];

const ethics = [
  "공모전 요강에서 AI 사용 가능 여부 확인",
  "AI 생성물 제출 가능 범위 확인",
  "실존 인물 얼굴, 유명인, 캐릭터 직접 모방 금지",
  "브랜드 로고, 상표, 저작권 캐릭터 사용 금지",
  "특정 작가의 이름을 넣어 스타일 복제 요청하지 않기",
  "AI 생성 이미지는 손, 글자, 물체 왜곡 확인",
  "Canva Pro 요소와 템플릿 라이선스 확인",
  "작품 설명서에 AI 활용 범위 투명하게 기재",
];

const samples = [
  {
    type: "실무형",
    title: "도시 안전 캠페인",
    concept: "밤길의 불안을 빛의 네트워크로 바꾸는 공공 포스터",
    copy: "혼자 걷는 길도, 함께 켜질 수 있다.",
  },
  {
    type: "창의형",
    title: "플라스틱 절감 포스터",
    concept: "바다가 거대한 영수증처럼 펼쳐지는 시각적 은유",
    copy: "우리가 버린 값은 아직 결제 중입니다.",
  },
  {
    type: "대안형",
    title: "청년 정신건강 캠페인",
    concept: "말풍선이 아닌 빈칸으로 감정을 보여주는 조용한 포스터",
    copy: "말하지 못한 문장도 신호입니다.",
  },
];

function App() {
  const [activeTab, setActiveTab] = useState("workflow");
  const [selectedStage, setSelectedStage] = useState(stages[0]);
  const [checked, setChecked] = useState([]);
  const [brief, setBrief] = useState(
    "공모전명:\n주제:\n타깃:\n제출 규격:\n심사 기준:\nAI 사용 가능 여부:\n마감일:\n주의사항:"
  );

  const progress = useMemo(() => {
    return Math.round((checked.length / ethics.length) * 100);
  }, [checked]);

  const toggleCheck = (item) => {
    setChecked((prev) =>
      prev.includes(item)
        ? prev.filter((checkedItem) => checkedItem !== item)
        : [...prev, item]
    );
  };

  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      alert("복사 완료!");
    } catch {
      alert("복사에 실패했습니다. 직접 드래그해서 복사해주세요.");
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-white p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="grid md:grid-cols-[1.5fr_0.8fr] gap-4">
          <section className="bg-neutral-900 border border-neutral-800 rounded-3xl p-8">
            <p className="text-violet-300 font-semibold mb-3">
              AI Design Competition Workflow
            </p>
            <h1 className="text-4xl md:text-5xl font-black leading-tight">
              시각디자인 공모전
              <br />
              AI 워크플로우 대시보드
            </h1>
            <p className="text-neutral-300 mt-4 leading-relaxed">
              아이디어 발상부터 Midjourney 무드보드, Canva 편집, 최종
              포스터 검수까지 한 번에 관리하는 웹페이지입니다.
            </p>
          </section>

          <section className="bg-violet-700 rounded-3xl p-8">
            <ShieldCheck size={40} />
            <h2 className="text-2xl font-bold mt-4">규정 준수율</h2>
            <p className="text-6xl font-black mt-3">{progress}%</p>
            <div className="w-full h-3 bg-white/20 rounded-full mt-4 overflow-hidden">
              <div
                className="h-full bg-white rounded-full"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-sm text-violet-100 mt-4">
              체크리스트를 완료할수록 올라갑니다.
            </p>
          </section>
        </header>

        <nav className="flex flex-wrap gap-2 bg-neutral-900 border border-neutral-800 rounded-2xl p-2">
          {[
            ["workflow", "단계별 워크플로우"],
            ["prompt", "프롬프트 가이드"],
            ["samples", "샘플 작품"],
            ["ethics", "윤리·규정 체크"],
          ].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`px-4 py-3 rounded-xl font-semibold ${
                activeTab === id
                  ? "bg-violet-600 text-white"
                  : "text-neutral-300 hover:bg-neutral-800"
              }`}
            >
              {label}
            </button>
          ))}
        </nav>

        {activeTab === "workflow" && (
          <main className="grid lg:grid-cols-[0.9fr_1.2fr] gap-4">
            <section className="space-y-3">
              {stages.map((stage) => {
                const Icon = stage.icon;
                const isActive = selectedStage.id === stage.id;

                return (
                  <button
                    key={stage.id}
                    onClick={() => setSelectedStage(stage)}
                    className={`w-full text-left border rounded-2xl p-4 ${
                      isActive
                        ? "bg-violet-600 border-violet-400"
                        : "bg-neutral-900 border-neutral-800 hover:bg-neutral-800"
                    }`}
                  >
                    <div className="flex gap-3 items-start">
                      <Icon size={24} />
                      <div>
                        <h3 className="font-bold">{stage.title}</h3>
                        <p className="text-sm text-neutral-300 mt-1">
                          {stage.goal}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </section>

            <section className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6">
              <h2 className="text-2xl font-bold">{selectedStage.title}</h2>
              <p className="text-neutral-300 mt-2">{selectedStage.goal}</p>

              <p className="text-sm text-neutral-400 mt-6 mb-2">
                복사용 프롬프트
              </p>
              <textarea
                value={selectedStage.prompt}
                readOnly
                className="w-full min-h-[280px] bg-neutral-950 border border-neutral-700 rounded-2xl p-4 text-neutral-100"
              />

              <button
                onClick={() => copyText(selectedStage.prompt)}
                className="mt-4 bg-white text-neutral-950 px-5 py-3 rounded-xl font-bold inline-flex items-center gap-2"
              >
                <Clipboard size={18} />
                프롬프트 복사
              </button>
            </section>
          </main>
        )}

        {activeTab === "prompt" && (
          <main className="grid lg:grid-cols-2 gap-4">
            <section className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6">
              <h2 className="text-2xl font-bold">브리프 입력 템플릿</h2>
              <p className="text-neutral-300 mt-2">
                공모전 요강을 여기에 정리한 뒤 복사해서 ChatGPT에 넣으면
                됩니다.
              </p>
              <textarea
                value={brief}
                onChange={(e) => setBrief(e.target.value)}
                className="w-full min-h-[300px] bg-neutral-950 border border-neutral-700 rounded-2xl p-4 text-neutral-100 mt-4"
              />
              <button
                onClick={() => copyText(brief)}
                className="mt-4 bg-violet-600 px-5 py-3 rounded-xl font-bold"
              >
                브리프 복사
              </button>
            </section>

            <section className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6">
              <h2 className="text-2xl font-bold">Midjourney 프롬프트 구조</h2>
              <div className="space-y-4 mt-4 text-neutral-300">
                <p>
                  <b className="text-white">Subject:</b> 무엇을 보여줄지
                </p>
                <p>
                  <b className="text-white">Style:</b> 어떤 분위기인지
                </p>
                <p>
                  <b className="text-white">Color:</b> 색감
                </p>
                <p>
                  <b className="text-white">Composition:</b> 화면 구도
                </p>
                <p>
                  <b className="text-white">Avoid:</b> 피해야 할 요소
                </p>
              </div>

              <div className="bg-neutral-950 border border-neutral-800 rounded-2xl p-4 mt-6 text-sm text-neutral-300">
                symbolic poster design about digital loneliness, fragmented
                glass smartphone, lonely blue light, strong negative space,
                editorial typography area, no logo, no celebrity, no
                copyrighted character --ar 3:4 --style raw
              </div>
            </section>
          </main>
        )}

        {activeTab === "samples" && (
          <main className="grid md:grid-cols-3 gap-4">
            {samples.map((sample) => (
              <section
                key={sample.title}
                className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6"
              >
                <p className="text-violet-300 font-semibold">{sample.type}</p>
                <h2 className="text-2xl font-bold mt-2">{sample.title}</h2>
                <p className="text-neutral-300 mt-4">{sample.concept}</p>
                <p className="text-xl font-bold text-violet-200 mt-6">
                  “{sample.copy}”
                </p>
              </section>
            ))}
          </main>
        )}

        {activeTab === "ethics" && (
          <main className="grid lg:grid-cols-[1.1fr_0.8fr] gap-4">
            <section className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6">
              <h2 className="text-2xl font-bold">
                AI 윤리·공모전 규정 체크리스트
              </h2>

              <div className="space-y-3 mt-5">
                {ethics.map((item) => (
                  <label
                    key={item}
                    className="flex gap-3 bg-neutral-950 border border-neutral-800 rounded-2xl p-4 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={checked.includes(item)}
                      onChange={() => toggleCheck(item)}
                    />
                    <span className="text-neutral-300">{item}</span>
                  </label>
                ))}
              </div>
            </section>

            <section className="bg-amber-500/10 border border-amber-400/30 rounded-3xl p-6">
              <AlertTriangle className="text-amber-300" size={40} />
              <h2 className="text-2xl font-bold text-amber-100 mt-4">
                위험 신호
              </h2>
              <ul className="space-y-3 mt-4 text-neutral-200">
                <li>• 유명 캐릭터와 비슷한 이미지 사용</li>
                <li>• 특정 작가 스타일을 직접 따라 하는 프롬프트</li>
                <li>• 브랜드 로고나 상표 사용</li>
                <li>• 실존 인물 얼굴 합성</li>
                <li>• AI 생성 이미지를 수정 없이 그대로 제출</li>
              </ul>
            </section>
          </main>
        )}
      </div>
    </div>
  );
}

export default App;