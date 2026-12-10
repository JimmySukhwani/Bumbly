import { useState } from 'react';
import { ComingSoon } from './components/ComingSoon';
import { EnglishSetup } from './components/EnglishSetup';
import { ScienceSetup } from './components/ScienceSetup';
import { Header } from './components/Header';
import { VoiceDialog } from './components/VoiceDialog';
import { GameDialog } from './components/GameDialog';
import { BeeBeats } from './games/beats/BeeBeats';
import { BubblePop } from './games/bubbles/BubblePop';
import { ClockCatch } from './games/clock/ClockCatch';
import { gameInfo, type GameId } from './games/games';
import { BeeShop } from './games/shop/BeeShop';
import { KidsDialog } from './components/KidsDialog';
import { MathSetup } from './components/MathSetup';
import { SetPanel } from './components/SetPanel';
import { englishReady } from './english/generator';
import type { Face } from './feedback/feedback';
import { FeedbackScreen } from './feedback/FeedbackScreen';
import { useFeedback } from './feedback/useFeedback';
import { unlockAudio } from './english/ui/audio';
import { primeSpeech } from './practice/ui/speech';
import { EnglishPractice } from './english/ui/EnglishPractice';
import { PracticeScreen } from './practice/ui/PracticeScreen';
import { ADD_SUB } from './topics/registry';
import { TopicPractice } from './topics/ui/TopicPractice';
import { traceSetupOf } from './trace/set';
import { TracePractice } from './trace/ui/TracePractice';
import { TraceSheet } from './trace/ui/TraceSheet';
import { buildRecord, type SetOutcome } from './progress/history';
import { englishTopic, mathTopic, scienceTopic } from './progress/labels';
import { ProgressScreen } from './progress/ProgressScreen';
import { useHistory } from './progress/useHistory';
import { WorksheetScreen } from './worksheet/WorksheetScreen';
import { activeKid } from './profiles/reducer';
import { kidProgress, totals } from './coding/progress';
import { BackToCourses, CodingHome } from './coding/ui/CodingHome';
import { useCoding } from './coding/useCoding';
import { COURSES, READY, lessonLabel } from './coding/courses';
import { CourseMap } from './coding/ui/CourseMap';
import { DesignLesson } from './design/ui/DesignLesson';
import { HtmlLesson } from './html/ui/HtmlLesson';
import { LessonScreen } from './python/ui/LessonScreen';
import { SPELL_UNITS, spellNode } from './spelling/course';
import { dueWords, kidSpelling } from './spelling/progress';
import { SpellLesson, type SpellTask } from './spelling/ui/SpellLesson';
import { SpellingMap } from './spelling/ui/SpellingMap';
import { useSpelling } from './spelling/useSpelling';
import { SMART_COURSES, SMART_READY } from './smart/courses';
import { SmartLesson } from './smart/ui/SmartLesson';
import { useSmart } from './smart/useSmart';
import { unlockGameSound } from './games/sound';
import { useAppData } from './profiles/useAppData';

type Screen = 'setup' | 'practice' | 'worksheet' | 'progress' | 'feedback' | 'game' | 'lesson' | 'spell' | 'smart';

export default function App() {
  const { data, dispatch, saveFailed } = useAppData();
  const [screen, setScreen] = useState<Screen>('setup');
  const [game, setGame] = useState<GameId>('bubbles');
  const [editingKids, setEditingKids] = useState(false);
  const [pickingVoice, setPickingVoice] = useState(false);
  const [pickingGame, setPickingGame] = useState(false);
  const kid = activeKid(data);
  const subject = kid.subject;
  const { history, record, clear } = useHistory();
  const fb = useFeedback();
  const coding = useCoding();
  const [lessonId, setLessonId] = useState('bee-1');
  const smart = useSmart();
  const sp = useSpelling();
  const [spellTask, setSpellTask] = useState<SpellTask>({ kind: 'lesson', nodeId: 'first-1', due: [] });
  const topicNow = () =>
    subject === 'math' ? mathTopic(kid.math, kid.grade) : subject === 'science' ? scienceTopic(kid.science, kid.grade) : englishTopic(kid.english);
  const onSetDone = (o: SetOutcome) => {
    record(buildRecord({ ...o, ...topicNow(), kidId: kid.id, subject, endedAt: Date.now() }));
  };
  const onRate = (face: Face, setId: string) => {
    const t = topicNow();
    fb.rate({ id: setId, kidId: kid.id, kidName: kid.name, subject, topic: t.topic, label: t.label, face });
  };

  if (screen === 'feedback') {
    return (
      <div className="app theme-feedback">
        <FeedbackScreen
          kids={data.kids}
          activeKid={kid}
          feedback={fb.feedback}
          onAdd={fb.addNote}
          onRemove={fb.removeNote}
          onBack={() => setScreen('setup')}
        />
      </div>
    );
  }

  if (screen === 'progress') {
    return (
      <div className="app theme-progress">
        <ProgressScreen
          kids={data.kids}
          initialKidId={kid.id}
          history={history}
          onClear={clear}
          onBack={() => setScreen('setup')}
        />
      </div>
    );
  }

  if (screen === 'game') {
    const info = gameInfo(game);
    const props = {
      grade: kid.grade,
      onSetDone: (o: SetOutcome) =>
        record(buildRecord({ ...o, grade: kid.grade, topic: info.topic, label: info.label, kidId: kid.id, subject: info.subject, endedAt: Date.now() })),
      onExit: () => setScreen('setup'),
    };
    return (
      <div className={`app theme-${info.subject} practice-app`}>
        {game === 'shop' ? (
          <BeeShop {...props} />
        ) : game === 'clock' ? (
          <ClockCatch {...props} />
        ) : game === 'beats' || game === 'wordbeats' ? (
          <BeeBeats {...props} mode={game === 'wordbeats' ? 'letters' : 'math'} />
        ) : (
          <BubblePop {...props} mode={game === 'letters' ? 'letters' : game === 'scibubbles' ? 'science' : 'math'} />
        )}
      </div>
    );
  }

  if (screen === 'spell') {
    const t = spellTask;
    const node = t.kind === 'lesson' ? spellNode(t.nodeId)! : null;
    const label = node ? `Spelling · ${node.unit.title} · ${node.title}` : `Spelling · Skip-ahead quiz · ${SPELL_UNITS[t.kind === 'quiz' ? t.unitIndex : 0].title}`;
    const topic = t.kind === 'lesson' ? `spelling:${t.nodeId}` : `spelling:quiz-${t.unitIndex}`;
    return (
      <div className="app theme-spelling practice-app">
        <SpellLesson
          key={topic}
          task={t}
          onFinished={(spelled, passed, challenges) => (t.kind === 'lesson' ? sp.lessonDone(kid.id, t.nodeId, spelled, challenges) : sp.quizDone(kid.id, t.unitIndex, passed, spelled))}
          onSetDone={(o: SetOutcome) => record(buildRecord({ ...o, grade: kid.grade, topic, label, kidId: kid.id, subject: 'spelling', endedAt: Date.now() }))}
          onExit={() => setScreen('setup')}
        />
      </div>
    );
  }

  const openCourse = READY.find((c) => c.id === kid.coding.course);

  if (screen === 'lesson') {
    const course = openCourse ?? READY[0];
    const Lesson = course.id === 'design' ? DesignLesson : course.id === 'html' ? HtmlLesson : LessonScreen;
    return (
      <div className="app theme-coding practice-app">
        <Lesson
          key={`${course.id}:${lessonId}`}
          nodeId={lessonId}
          autoRead={kid.grade === 'prek' || kid.grade === 'k'}
          onFinished={() => coding.finish(course.id, kid.id, lessonId)}
          onSetDone={(o: SetOutcome) =>
            record(buildRecord({ ...o, grade: kid.grade, topic: `${course.id}:${lessonId}`, label: lessonLabel(course, lessonId), kidId: kid.id, subject: 'coding', endedAt: Date.now() }))
          }
          onExit={() => setScreen('setup')}
        />
      </div>
    );
  }

  const openSmart = SMART_READY.find((c) => c.id === kid.smart.course);

  if (screen === 'smart') {
    const course = openSmart ?? SMART_READY[0];
    return (
      <div className="app theme-smart practice-app">
        <SmartLesson
          key={`${course.id}:${lessonId}`}
          course={course.id}
          nodeId={lessonId}
          autoRead={kid.grade === 'prek' || kid.grade === 'k'}
          onFinished={() => smart.finish(course.id, kid.id, lessonId)}
          onSetDone={(o: SetOutcome) =>
            record(buildRecord({ ...o, grade: kid.grade, topic: `${course.id}:${lessonId}`, label: lessonLabel(course, lessonId), kidId: kid.id, subject: 'smart', endedAt: Date.now() }))
          }
          onExit={() => setScreen('setup')}
        />
      </div>
    );
  }

  // Tracing (PLAN.md 4b): its own screen and worksheet.
  const trace = traceSetupOf(kid);
  if (trace && (screen === 'practice' || screen === 'worksheet')) {
    return screen === 'practice' ? (
      <div className={`app theme-${subject} practice-app`}>
        <TracePractice {...trace} kidName={kid.name} onSetDone={onSetDone} onRate={onRate} onExit={() => setScreen('setup')} />
      </div>
    ) : (
      <div className={`app theme-${subject} theme-worksheet`}>
        <TraceSheet setup={trace} kidName={kid.name} subject={subject === 'math' ? 'Math' : 'English'} onBack={() => setScreen('setup')} />
      </div>
    );
  }

  if (screen === 'practice' && subject === 'math' && kid.math.topic !== ADD_SUB) {
    return (
      <div className="app theme-math practice-app">
        <TopicPractice
          focus={kid.math.focus}
          count={kid.math.count}
          autoRead={kid.grade === 'prek' || kid.grade === 'k'}
          onSetDone={onSetDone}
          onRate={onRate}
          onExit={() => setScreen('setup')}
        />
      </div>
    );
  }

  if (screen === 'practice' && subject === 'science' && kid.science.focus) {
    return (
      <div className="app theme-science practice-app">
        <TopicPractice
          focus={kid.science.focus}
          count={kid.science.count}
          autoRead={kid.grade === 'prek' || kid.grade === 'k'}
          onSetDone={onSetDone}
          onRate={onRate}
          onExit={() => setScreen('setup')}
        />
      </div>
    );
  }

  if (screen === 'practice' && subject === 'math') {
    return (
      <div className="app theme-math practice-app">
        <PracticeScreen settings={kid.math} grade={kid.grade} onSetDone={onSetDone} onRate={onRate} onExit={() => setScreen('setup')} />
      </div>
    );
  }

  if (screen === 'practice' && subject === 'english' && englishReady(kid.english)) {
    return (
      <div className="app theme-english practice-app">
        <EnglishPractice settings={kid.english} kidName={kid.name} onSetDone={onSetDone} onRate={onRate} onExit={() => setScreen('setup')} />
      </div>
    );
  }

  if (screen === 'worksheet' && (subject === 'math' || (subject === 'science' && kid.science.focus) || (subject === 'english' && englishReady(kid.english)))) {
    return (
      <div className={`app theme-${subject} theme-worksheet`}>
        <WorksheetScreen kid={kid} onBack={() => setScreen('setup')} />
      </div>
    );
  }

  if (screen !== 'setup') {
    return (
      <div className={`app theme-${subject}`}>
        <ComingSoon kind={screen} kid={kid} onBack={() => setScreen('setup')} />
      </div>
    );
  }

  return (
    <div className={`app theme-${subject}`}>
      <Header
        kids={data.kids}
        activeKid={kid}
        onSelectKid={(id) => dispatch({ type: 'selectKid', id })}
        onSubject={(s) => dispatch({ type: 'setSubject', subject: s })}
        onEditKids={() => setEditingKids(true)}
        onProgress={() => setScreen('progress')}
        onFeedback={() => setScreen('feedback')}
        onVoice={() => {
          primeSpeech();
          setPickingVoice(true);
        }}
      />

      {saveFailed && (
        <p className="notice" role="status">
          This browser is not saving settings (private browsing can do this). Everything still works.
        </p>
      )}

      {subject === 'coding' ? (
        <main className="main main-python">
          {openCourse ? (
            <>
              <BackToCourses onBack={() => dispatch({ type: 'setCourse', course: '' })} />
              <CourseMap
                key={openCourse.id}
                course={openCourse}
                kidName={kid.name}
                progress={kidProgress(coding.data[openCourse.id], kid.id)}
                {...totals(Object.values(coding.data), kid.id, Date.now())}
                onStart={(id) => {
                  // Inside the tap, so sound and speech can play on iPad.
                  primeSpeech();
                  unlockGameSound();
                  setLessonId(id);
                  setScreen('lesson');
                }}
              />
            </>
          ) : (
            <CodingHome
              courses={COURSES}
              label="Coding progress"
              kidName={kid.name}
              kidId={kid.id}
              data={coding.data}
              {...totals(Object.values(coding.data), kid.id, Date.now())}
              onPick={(course) => {
                primeSpeech();
                dispatch({ type: 'setCourse', course });
              }}
            />
          )}
        </main>
      ) : subject === 'smart' ? (
        <main className="main main-python">
          {openSmart ? (
            <>
              <BackToCourses onBack={() => dispatch({ type: 'setSmartCourse', course: '' })} />
              <CourseMap
                key={openSmart.id}
                course={openSmart}
                kidName={kid.name}
                progress={kidProgress(smart.data[openSmart.id], kid.id)}
                {...totals(Object.values(smart.data), kid.id, Date.now())}
                onStart={(id) => {
                  // Inside the tap, so sound and speech can play on iPad.
                  primeSpeech();
                  unlockGameSound();
                  setLessonId(id);
                  setScreen('smart');
                }}
              />
            </>
          ) : (
            <CodingHome
              courses={SMART_COURSES}
              label="Smart and Safe progress"
              kidName={kid.name}
              kidId={kid.id}
              data={smart.data}
              {...totals(Object.values(smart.data), kid.id, Date.now())}
              onPick={(course) => {
                primeSpeech();
                dispatch({ type: 'setSmartCourse', course });
              }}
            />
          )}
        </main>
      ) : subject === 'spelling' ? (
        <main className="main main-python">
          <SpellingMap
            kidName={kid.name}
            progress={kidSpelling(sp.data, kid.id)}
            onStart={(id) => {
              // Inside the tap, so sound and speech can play on iPad.
              primeSpeech();
              unlockGameSound();
              setSpellTask({ kind: 'lesson', nodeId: id, due: dueWords(kidSpelling(sp.data, kid.id)) });
              setScreen('spell');
            }}
            onQuiz={(unitIndex) => {
              primeSpeech();
              unlockGameSound();
              setSpellTask({ kind: 'quiz', unitIndex });
              setScreen('spell');
            }}
          />
        </main>
      ) : (
      <main className="main">
        {subject === 'math' ? (
          <MathSetup settings={kid.math} grade={kid.grade} onChange={(patch) => dispatch({ type: 'updateMath', patch })} />
        ) : subject === 'science' ? (
          <ScienceSetup settings={kid.science} grade={kid.grade} onChange={(patch) => dispatch({ type: 'updateScience', patch })} />
        ) : (
          <EnglishSetup settings={kid.english} onChange={(patch) => dispatch({ type: 'updateEnglish', patch })} />
        )}
        <SetPanel kid={kid} onPractice={() => {
            // Inside the tap, so sound can play on iPhone and iPad.
            if (subject === 'english') unlockAudio();
            else if (subject === 'science' || kid.math.topic !== ADD_SUB) primeSpeech();
            setScreen('practice');
          }} onWorksheet={() => setScreen('worksheet')} onGame={() => {
            primeSpeech();
            setPickingGame(true);
          }} />
      </main>
      )}

      {pickingGame && (
        <GameDialog
          grade={kid.grade}
          subject={subject}
          onPick={(id) => {
            setPickingGame(false);
            setGame(id);
            setScreen('game');
          }}
          onClose={() => setPickingGame(false)}
        />
      )}
      {pickingVoice && <VoiceDialog onClose={() => setPickingVoice(false)} />}
      {editingKids && <KidsDialog kids={data.kids} dispatch={dispatch} onClose={() => setEditingKids(false)} />}
    </div>
  );
}
