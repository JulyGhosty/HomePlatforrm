import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useFilterChips } from '../components/ActiveFilters';
import { Icon } from '../components/Icon';
import { ListingCard, ListingCardSkeleton } from '../components/ListingCard';
import { useConfig, useFeed } from '../hooks/queries';
import { useI18n, type MessageKey } from '../i18n';
import { applyRequest, parseRequest } from '../lib/assistant';
import { EMPTY_FILTERS, type Filters } from '../lib/filters';
import { useFilters } from '../lib/FiltersContext';
import '../styles/assistant.css';

/** One turn of the conversation. A reply carries the filters it searched with, so it can be shown again. */
type Turn =
  | { id: number; from: 'user'; text: string }
  | { id: number; from: 'bot'; kind: 'results'; filters: Filters; reset: boolean }
  | { id: number; from: 'bot'; kind: 'lost' };

const STORAGE_KEY = 'hp.assistant';
const EXAMPLES: MessageKey[] = ['assistant.example1', 'assistant.example2', 'assistant.example3', 'assistant.example4'];

function readTurns(): Turn[] {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Turn[]) : [];
  } catch {
    return [];
  }
}

/** The filters the conversation has built up so far. */
function lastFilters(turns: Turn[]): Filters {
  for (let i = turns.length - 1; i >= 0; i--) {
    const turn = turns[i]!;
    if (turn.from === 'bot' && turn.kind === 'results') return turn.filters;
  }
  return EMPTY_FILTERS;
}

function Results({ turn }: { turn: Extract<Turn, { kind: 'results' }> }) {
  const { t } = useI18n();
  const { set } = useFilters();
  const navigate = useNavigate();
  const chips = useFilterChips(turn.filters);
  const feed = useFeed(turn.filters, 3);
  const total = feed.data?.total;

  const open = (to: string) => {
    set(turn.filters);
    navigate(to);
  };

  return (
    <div className="msg msg-bot">
      {turn.reset && <p>{t('assistant.reset')}</p>}
      <p className="msg-label">{t('assistant.looked')}</p>
      <ul className="chip-row" aria-label={t('assistant.looked')}>
        {chips.map((c) => (
          <li key={c.key} className="chip chip-static">
            <span aria-hidden="true">{c.label}</span>
            <span className="sr-only">{c.text}</span>
          </li>
        ))}
      </ul>

      {feed.isPending ? (
        <div className="assistant-cards">
          <ListingCardSkeleton />
        </div>
      ) : feed.isError ? (
        <p className="msg-note">{t('error.generic')}</p>
      ) : total === 0 ? (
        <p>{t('assistant.none')}</p>
      ) : (
        <>
          <p>
            <strong>{t('assistant.found', { count: total ?? 0 })}</strong>
          </p>
          <div className="assistant-cards">
            {feed.data.items.map((l) => (
              <ListingCard key={l.id} listing={l} compact />
            ))}
          </div>
        </>
      )}

      <div className="msg-actions">
        {total ? (
          <>
            <button type="button" className="btn btn-primary" onClick={() => open('/search/results')}>
              {t('assistant.showAll', { count: total })}
            </button>
            <button type="button" className="btn" onClick={() => open('/map')}>
              <Icon name="map" size={16} /> {t('assistant.onMap')}
            </button>
          </>
        ) : null}
        <button type="button" className="btn" onClick={() => open('/search')}>
          <Icon name="filter" size={16} /> {t('assistant.adjust')}
        </button>
      </div>
    </div>
  );
}

export function AssistantPage() {
  const { t } = useI18n();
  const config = useConfig();
  const { set } = useFilters();
  const location = useLocation();
  const navigate = useNavigate();
  const [turns, setTurns] = useState<Turn[]>(readTurns);
  const [text, setText] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(turns.reduce((max, turn) => Math.max(max, turn.id), 0) + 1);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(turns));
    } catch {
      /* ignore */
    }
    endRef.current?.scrollIntoView?.({ block: 'end', behavior: 'smooth' });
  }, [turns]);

  const ask = useCallback(
    (raw: string) => {
      const sentence = raw.trim();
      if (!sentence || !config.data) return;
      setTurns((prev) => {
        const parsed = parseRequest(sentence, config.data);
        const you: Turn = { id: nextId.current++, from: 'user', text: sentence };
        if (parsed.recognised === 0) return [...prev, you, { id: nextId.current++, from: 'bot', kind: 'lost' }];
        const filters = applyRequest(lastFilters(prev), parsed, EMPTY_FILTERS);
        return [...prev, you, { id: nextId.current++, from: 'bot', kind: 'results', filters, reset: parsed.reset }];
      });
    },
    [config.data],
  );

  // The latest answer is also what Search and the map show, so "Adjust filters" starts from it.
  const current = useMemo(() => lastFilters(turns), [turns]);
  useEffect(() => {
    if (turns.length) set(current);
  }, [current, set, turns.length]);

  // A question typed on the home screen arrives as navigation state.
  const handed = useRef(false);
  useEffect(() => {
    const asked = (location.state as { ask?: string } | null)?.ask;
    if (!asked || handed.current || !config.data) return;
    handed.current = true;
    navigate(location.pathname, { replace: true, state: null });
    ask(asked);
  }, [location.state, location.pathname, config.data, ask, navigate]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    ask(text);
    setText('');
  };

  const fresh = turns.length === 0;
  return (
    <div className="page page-narrow assistant">
      <div className="page-header">
        <h1 className="page-title">{t('assistant.title')}</h1>
        {!fresh && (
          <button type="button" className="link-btn" onClick={() => setTurns([])}>
            {t('assistant.new')}
          </button>
        )}
      </div>

      <div className="thread" aria-live="polite">
        <div className="msg msg-bot">
          <p>{t('assistant.intro')}</p>
          <p className="msg-note">{t('assistant.limits')}</p>
          {fresh && (
            <>
              <p className="msg-label">{t('assistant.examples')}</p>
              <div className="chip-row">
                {EXAMPLES.map((key) => (
                  <button key={key} type="button" className="chip" disabled={!config.data} onClick={() => ask(t(key))}>
                    {t(key)}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {turns.map((turn) =>
          turn.from === 'user' ? (
            <div key={turn.id} className="msg msg-user">
              <span className="sr-only">{t('assistant.you')}: </span>
              {turn.text}
            </div>
          ) : turn.kind === 'lost' ? (
            <div key={turn.id} className="msg msg-bot">
              <p>{t('assistant.noIdea')}</p>
              <p className="msg-label">{t('assistant.examples')}</p>
              <div className="chip-row">
                {EXAMPLES.map((key) => (
                  <button key={key} type="button" className="chip" onClick={() => ask(t(key))}>
                    {t(key)}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <Results key={turn.id} turn={turn} />
          ),
        )}
        {turns.some((x) => x.from === 'bot' && x.kind === 'results') && (
          <p className="msg-note thread-hint">{t('assistant.refineHint')}</p>
        )}
        {config.isError && <p className="msg-note">{t('assistant.configError')}</p>}
        <div ref={endRef} />
      </div>

      <form className="composer sticky-action" onSubmit={submit}>
        <input
          className="composer-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t('assistant.placeholder')}
          aria-label={t('assistant.placeholder')}
          enterKeyHint="send"
          autoComplete="off"
        />
        <button type="submit" className="btn btn-primary composer-send" disabled={!text.trim() || !config.data} aria-label={t('assistant.send')}>
          <Icon name="send" size={18} />
        </button>
      </form>
    </div>
  );
}
