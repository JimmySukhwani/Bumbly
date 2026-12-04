import { useState } from 'react';
import { ComingSoon } from './components/ComingSoon';
import { EnglishSetup } from './components/EnglishSetup';
import { Header } from './components/Header';
import { KidsDialog } from './components/KidsDialog';
import { MathSetup } from './components/MathSetup';
import { SetPanel } from './components/SetPanel';
import { englishReady } from './english/generator';
import { unlockAudio } from './english/ui/audio';
import { EnglishPractice } from './english/ui/EnglishPractice';
import { PracticeScreen } from './practice/ui/PracticeScreen';
import { buildRecord, type SetOutcome } from './progress/history';
import { englishTopic, mathTopic } from './progress/labels';
import { ProgressScreen } from './progress/ProgressScreen';
import { useHistory } from './progress/useHistory';
import { activeKid } from './profiles/reducer';
import { useAppData } from './profiles/useAppData';

type Screen = 'setup' | 'practice' | 'worksheet' | 'progress';

export default function App() {
  const { data, dispatch, saveFailed } = useAppData();
  const [screen, setScreen] = useState<Screen>('setup');
  const [editingKids, setEditingKids] = useState(false);
  const kid = activeKid(data);
  const subject = kid.subject;
  const { history, record, clear } = useHistory();
  const onSetDone = (o: SetOutcome) => {
    const t = subject === 'math' ? mathTopic(kid.math, kid.grade) : englishTopic(kid.english);
    record(buildRecord({ ...o, ...t, kidId: kid.id, subject, endedAt: Date.now() }));
  };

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

  if (screen === 'practice' && subject === 'math') {
    return (
      <div className="app theme-math practice-app">
        <PracticeScreen settings={kid.math} onSetDone={onSetDone} onExit={() => setScreen('setup')} />
      </div>
    );
  }

  if (screen === 'practice' && subject === 'english' && englishReady(kid.english)) {
    return (
      <div className="app theme-english practice-app">
        <EnglishPractice settings={kid.english} kidName={kid.name} onSetDone={onSetDone} onExit={() => setScreen('setup')} />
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
      />

      {saveFailed && (
        <p className="notice" role="status">
          This browser is not saving settings (private browsing can do this). Everything still works.
        </p>
      )}

      <main className="main">
        {subject === 'math' ? (
          <MathSetup settings={kid.math} onChange={(patch) => dispatch({ type: 'updateMath', patch })} />
        ) : (
          <EnglishSetup settings={kid.english} onChange={(patch) => dispatch({ type: 'updateEnglish', patch })} />
        )}
        <SetPanel kid={kid} onPractice={() => {
            // Inside the tap, so sound can play on iPhone and iPad.
            if (subject === 'english') unlockAudio();
            setScreen('practice');
          }} onWorksheet={() => setScreen('worksheet')} />
      </main>

      {editingKids && <KidsDialog kids={data.kids} dispatch={dispatch} onClose={() => setEditingKids(false)} />}
    </div>
  );
}
