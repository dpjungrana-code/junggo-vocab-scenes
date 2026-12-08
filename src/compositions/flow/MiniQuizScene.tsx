import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { FuriganaText, stripRuby } from '../../components/FuriganaText';
import { BRAND } from '../../components/branding/JungGoLogo';
import { FlowSubtitle } from '../../components/flow/FlowSubtitle';
import { fadeUp } from '../../components/flow/motion';
import { FlowIllustration } from '../../components/illustrations/FlowIllustrations';
import type { QuizPlan } from '../../engine/flowPlan';
import type { ThemeSpec } from '../../themes/types';
import type { FlowQuiz } from '../../types/flow';

const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

type MiniQuizSceneProps = {
  quiz: FlowQuiz;
  plan: QuizPlan;
  theme: ThemeSpec;
  bodyFont: string;
  displayFont: string;
};

const COUNTDOWN_CIRCUMFERENCE = 2 * Math.PI * 52;

/** Interactive 3-question Mini Quiz with a visual 3-2-1 countdown and crisp answer reveal. */
export const MiniQuizScene: React.FC<MiniQuizSceneProps> = ({
  quiz,
  plan,
  theme,
  bodyFont,
  displayFont,
}) => {
  const frame = useCurrentFrame();
  const abs = frame + plan.from;
  const end = plan.from + plan.durationInFrames;

  const sceneOpacity = Math.min(
    interpolate(abs, [plan.from, plan.from + 8], [0, 1], CLAMP),
    interpolate(abs, [end - 8, end], [1, 0], CLAMP),
  );

  const firstQuestionFrom = plan.questions[0]?.from ?? end;
  const activeIdx = plan.questions.findIndex(
    (q) => abs >= q.from && abs < q.from + q.durationInFrames,
  );
  const currentQ = activeIdx >= 0 ? plan.questions[activeIdx] : null;
  const inIntro = abs < firstQuestionFrom;

  // Countdown calculation for active question
  let countdownNum: 3 | 2 | 1 | null = null;
  let ringProgress = 0;
  let digitScale = 1;
  let answerProgress = 0;

  if (currentQ) {
    const cdStart = currentQ.countdownStart;
    const cdEnd = currentQ.answerLine.startFrame - 4;
    const cdLen = Math.max(3, cdEnd - cdStart);
    if (abs >= cdStart && abs < cdEnd) {
      const rel = abs - cdStart;
      const stepLen = cdLen / 3;
      const stepIdx = Math.min(2, Math.floor(rel / stepLen));
      countdownNum = (3 - stepIdx) as 3 | 2 | 1;
      const stepLocal = rel - stepIdx * stepLen;
      ringProgress = clamp01(stepLocal / Math.max(1, stepLen));
      digitScale = interpolate(stepLocal, [0, 10], [1.28, 1], {
        ...CLAMP,
        easing: Easing.spring({ damping: 12 }),
      });
    } else if (abs >= cdEnd) {
      answerProgress = interpolate(abs, [cdEnd, cdEnd + 14], [0, 1], {
        ...CLAMP,
        easing: Easing.spring({ damping: 14 }),
      });
    }
  }

  const questionHeaderJpRuby = quiz.questionHeaderJpRuby ?? '何科[なにか]へ 行[い]きますか？';
  const thinkPromptEn = quiz.thinkPromptEn ?? 'Which department?';
  const waitingPrompt = quiz.waitingPrompt ?? '何科に いきますか？ · Which department should you visit?';
  const currentPromptLen = currentQ ? stripRuby(currentQ.question.promptJpRuby).length : 0;
  const currentAnswerLen = currentQ ? stripRuby(currentQ.question.answerJpRuby).length : 0;

  return (
    <div style={{ position: 'absolute', inset: 0, opacity: sceneOpacity }}>
      {/* Intro card before Q1 */}
      {inIntro ? (
        <div
          style={{
            position: 'absolute',
            left: 240,
            right: 240,
            top: 230,
            padding: '54px 64px',
            borderRadius: 32,
            backgroundColor: 'rgba(255, 255, 255, 0.96)',
            border: `2.5px solid ${theme.palette.frameBorder}`,
            boxShadow: '0 16px 40px rgba(35, 38, 44, 0.08)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            ...fadeUp(abs, plan.from + 4),
          }}
        >
          <div
            style={{
              padding: '7px 22px',
              borderRadius: 999,
              backgroundColor: BRAND.greenSoft,
              color: BRAND.greenDeep,
              fontFamily: bodyFont,
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: '0.14em',
            }}
          >
            MINI QUIZ · {plan.questions.length} QUESTIONS
          </div>
          <div style={{ marginTop: 22 }}>
            <FuriganaText
              text={quiz.titleJpRuby}
              theme={theme}
              fontSize={92}
              rubySize={30}
              fontFamily={displayFont}
              justify="center"
            />
          </div>
          <div
            style={{
              marginTop: 8,
              fontFamily: bodyFont,
              fontSize: 38,
              fontWeight: 700,
              color: theme.palette.accent,
            }}
          >
            {quiz.titleEn}
          </div>
          <div style={{ display: 'flex', gap: 20, marginTop: 36 }}>
            {plan.questions.map((q, idx) => (
              <div
                key={q.question.id}
                style={{
                  padding: '10px 24px',
                  borderRadius: 999,
                  backgroundColor: '#F5F3EC',
                  border: `2px solid ${theme.palette.frameBorder}`,
                  fontFamily: bodyFont,
                  fontSize: 24,
                  fontWeight: 700,
                  color: theme.palette.inkMuted,
                }}
              >
                Q{idx + 1}
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* Question Card */}
      {currentQ ? (
        <>
          {/* Quiz step pills */}
          <div
            style={{
              position: 'absolute',
              top: 152,
              left: 190,
              right: 190,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 12,
                padding: '8px 22px',
                borderRadius: 999,
                backgroundColor: BRAND.greenSoft,
                color: BRAND.greenDeep,
                fontFamily: bodyFont,
                fontSize: 22,
                fontWeight: 700,
                letterSpacing: '0.1em',
              }}
            >
              MINI QUIZ · {currentQ.index + 1} / {plan.questions.length}
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              {plan.questions.map((q, i) => {
                const done = i < currentQ.index;
                const active = i === currentQ.index;
                return (
                  <div
                    key={q.question.id}
                    style={{
                      padding: '8px 22px',
                      borderRadius: 999,
                      backgroundColor: active
                        ? theme.palette.accent
                        : done
                          ? BRAND.green
                          : 'rgba(255, 255, 255, 0.9)',
                      border: `2px solid ${
                        active ? theme.palette.accent : done ? BRAND.green : theme.palette.frameBorder
                      }`,
                      color: active || done ? '#FFFFFF' : theme.palette.inkMuted,
                      fontFamily: bodyFont,
                      fontSize: 22,
                      fontWeight: 700,
                    }}
                  >
                    {done ? `✓ Q${i + 1}` : `Q${i + 1}`}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Main question & answer card */}
          <div
            style={{
              position: 'absolute',
              left: 190,
              right: 190,
              top: 228,
              minHeight: 650,
              padding: '40px 58px 44px',
              boxSizing: 'border-box',
              borderRadius: 30,
              backgroundColor: 'rgba(255, 255, 255, 0.96)',
              border: `2.5px solid ${theme.palette.frameBorder}`,
              boxShadow: '0 16px 40px rgba(35, 38, 44, 0.08)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
              ...fadeUp(abs, currentQ.from + 2, 16),
            }}
          >
            {/* Question prompt */}
            {currentQ.question.scene ? (
              <div
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 44,
                }}
              >
                <div
                  style={{
                    width: 240,
                    height: 196,
                    borderRadius: 22,
                    backgroundColor: currentQ.question.accentSoft ?? BRAND.greenSoft,
                    border: `2px solid ${theme.palette.frameBorder}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 10,
                    flexShrink: 0,
                  }}
                >
                  <FlowIllustration
                    scene={currentQ.question.scene}
                    theme={theme}
                    startFrame={-10000}
                    fontFamily={bodyFont}
                    width={220}
                  />
                </div>
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    textAlign: 'left',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      fontFamily: bodyFont,
                      fontSize: 25,
                      fontWeight: 700,
                      color: BRAND.greenDeep,
                    }}
                  >
                    <span>Q{currentQ.index + 1} ·</span>
                    <FuriganaText
                      text={questionHeaderJpRuby}
                      theme={theme}
                      fontSize={26}
                      rubySize={12}
                      fontFamily={displayFont}
                      color={BRAND.greenDeep}
                      rubyColor={BRAND.green}
                    />
                  </div>
                  <div style={{ marginTop: 14 }}>
                    <FuriganaText
                      text={currentQ.question.promptJpRuby}
                      theme={theme}
                      fontSize={currentPromptLen > 10 ? 54 : 66}
                      rubySize={22}
                      fontFamily={displayFont}
                    />
                  </div>
                  <div
                    style={{
                      marginTop: 8,
                      fontFamily: bodyFont,
                      fontSize: 28,
                      fontWeight: 600,
                      color: theme.palette.inkMuted,
                    }}
                  >
                    {currentQ.question.promptEn}
                  </div>
                </div>
              </div>
            ) : (
              <div
                style={{
                  width: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    fontFamily: bodyFont,
                    fontSize: 25,
                    fontWeight: 700,
                    color: BRAND.greenDeep,
                  }}
                >
                  <span>Q{currentQ.index + 1} ·</span>
                  <FuriganaText
                    text={questionHeaderJpRuby}
                    theme={theme}
                    fontSize={26}
                    rubySize={12}
                    fontFamily={displayFont}
                    color={BRAND.greenDeep}
                    rubyColor={BRAND.green}
                  />
                </div>

                <div style={{ marginTop: 18 }}>
                  <FuriganaText
                    text={currentQ.question.promptJpRuby}
                    theme={theme}
                    fontSize={70}
                    rubySize={24}
                    fontFamily={displayFont}
                    justify="center"
                  />
                </div>

                <div
                  style={{
                    marginTop: 10,
                    fontFamily: bodyFont,
                    fontSize: 30,
                    fontWeight: 600,
                    color: theme.palette.inkMuted,
                  }}
                >
                  {currentQ.question.promptEn}
                </div>
              </div>
            )}

            <div
              style={{
                width: '100%',
                height: 2,
                backgroundColor: theme.palette.frameBorder,
                margin: '24px 0',
              }}
            />

            {/* Lower stage: either countdown OR crisp answer reveal */}
            <div
              style={{
                width: '100%',
                minHeight: 250,
                display: 'grid',
                placeItems: 'center',
              }}
            >
              {countdownNum !== null ? (
                <div
                  style={{
                    gridArea: '1 / 1',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 40,
                  }}
                >
                  <div style={{ position: 'relative', width: 140, height: 140 }}>
                    <svg width={140} height={140} viewBox="0 0 140 140">
                      <circle
                        cx={70}
                        cy={70}
                        r={52}
                        fill="#FFFFFF"
                        stroke="#E4E0D4"
                        strokeWidth={10}
                      />
                      <circle
                        cx={70}
                        cy={70}
                        r={52}
                        fill="none"
                        stroke={theme.palette.accent}
                        strokeWidth={10}
                        strokeLinecap="round"
                        strokeDasharray={COUNTDOWN_CIRCUMFERENCE}
                        strokeDashoffset={COUNTDOWN_CIRCUMFERENCE * ringProgress}
                        transform="rotate(-90 70 70)"
                      />
                    </svg>
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontFamily: bodyFont,
                        fontSize: 64,
                        fontWeight: 800,
                        color: theme.palette.accent,
                        transform: `scale(${digitScale})`,
                      }}
                    >
                      {countdownNum}
                    </div>
                  </div>
                  <div style={{ textAlign: 'left' }}>
                    <div
                      style={{
                        fontFamily: displayFont,
                        fontSize: 38,
                        fontWeight: 700,
                        color: theme.palette.ink,
                      }}
                    >
                      かんがえてみよう！
                    </div>
                    <div
                      style={{
                        marginTop: 4,
                        fontFamily: bodyFont,
                        fontSize: 26,
                        fontWeight: 600,
                        color: theme.palette.inkMuted,
                      }}
                    >
                      {thinkPromptEn}
                    </div>
                  </div>
                </div>
              ) : answerProgress > 0 ? (
                <div
                  style={{
                    gridArea: '1 / 1',
                    width: '100%',
                    padding: '26px 40px',
                    boxSizing: 'border-box',
                    borderRadius: 24,
                    backgroundColor: currentQ.question.accentSoft ?? BRAND.greenSoft,
                    border: `3px solid ${currentQ.question.accentColor ?? BRAND.green}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 28,
                    opacity: answerProgress,
                    transform: `scale(${interpolate(answerProgress, [0, 1], [0.92, 1], CLAMP)})`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
                    <div
                      style={{
                        width: 64,
                        height: 64,
                        borderRadius: '50%',
                        backgroundColor: BRAND.green,
                        color: '#FFFFFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontFamily: bodyFont,
                        fontSize: 34,
                        fontWeight: 800,
                        flexShrink: 0,
                      }}
                    >
                      ✓
                    </div>
                    <div>
                      <div
                        style={{
                          fontFamily: bodyFont,
                          fontSize: 21,
                          fontWeight: 700,
                          letterSpacing: '0.1em',
                          color: BRAND.greenDeep,
                          marginBottom: 4,
                        }}
                      >
                        せいかい · ANSWER
                      </div>
                      <FuriganaText
                        text={currentQ.question.answerJpRuby}
                        theme={theme}
                        fontSize={currentAnswerLen >= 10 ? 48 : 64}
                        rubySize={currentAnswerLen >= 10 ? 17 : 22}
                        fontFamily={displayFont}
                      />
                    </div>
                  </div>

                  <div
                    style={{
                      fontFamily: bodyFont,
                      fontSize: currentAnswerLen >= 10 ? 26 : 32,
                      fontWeight: 700,
                      color: currentQ.question.accentColor ?? BRAND.greenDeep,
                      textAlign: 'right',
                      flexShrink: 0,
                    }}
                  >
                    {currentQ.question.answerEn}
                  </div>
                </div>
              ) : (
                <div
                  style={{
                    gridArea: '1 / 1',
                    fontFamily: bodyFont,
                    fontSize: 28,
                    fontWeight: 600,
                    color: theme.palette.inkMuted,
                  }}
                >
                  {waitingPrompt}
                </div>
              )}
            </div>
          </div>
        </>
      ) : null}

      <FlowSubtitle lines={plan.allLines} theme={theme} fontFamily={bodyFont} from={plan.from} />
    </div>
  );
};

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}
