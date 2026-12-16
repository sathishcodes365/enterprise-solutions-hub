import {
  Avatar,
  Spinner,
  Tag,
  TagPicker,
  TagPickerControl,
  TagPickerGroup,
  TagPickerInput,
  TagPickerList,
  TagPickerOption,
  type TagPickerProps,
} from '@fluentui/react-components';
import { useEffect, useState } from 'react';
import { searchPeople } from '../services/leaveService';
import type { Person } from '../types/leave';
import { getErrorMessage } from '../utils/errors';

const NO_RESULTS = '__no-results__';
const MIN_QUERY = 2;
const DEBOUNCE_MS = 250;

interface SearchResult {
  query: string;
  people: Person[];
  error?: string;
}

interface PeoplePickerProps {
  value: Person[];
  onChange: (people: Person[]) => void;
  /** Emails that must not be picked (e.g. the requester and the approver). */
  excludeEmails?: string[];
  disabled?: boolean;
  placeholder?: string;
}

/** Multi-select directory search. Search goes through leaveService.searchPeople (Office 365 Users later). */
export function PeoplePicker({ value, onChange, excludeEmails = [], disabled, placeholder }: PeoplePickerProps) {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<SearchResult>({ query: '', people: [] });
  const term = query.trim();

  useEffect(() => {
    if (term.length < MIN_QUERY) return;
    let active = true;
    const timer = window.setTimeout(() => {
      searchPeople(term)
        .then((people) => active && setResult({ query: term, people }))
        .catch((error: unknown) => active && setResult({ query: term, people: [], error: getErrorMessage(error) }));
    }, DEBOUNCE_MS);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [term]);

  const searching = term.length >= MIN_QUERY && result.query !== term;
  const blocked = new Set([...excludeEmails, ...value.map((p) => p.email)].map((e) => e.toLowerCase()));
  const options = result.query === term ? result.people.filter((p) => !blocked.has(p.email.toLowerCase())) : [];

  const handleSelect: TagPickerProps['onOptionSelect'] = (_, data) => {
    if (data.value === NO_RESULTS) return;
    const alreadySelected = value.some((p) => p.email === data.value);
    if (alreadySelected) {
      onChange(value.filter((p) => p.email !== data.value));
      return;
    }
    const person = options.find((p) => p.email === data.value);
    if (person) {
      onChange([...value, person]);
      setQuery('');
    }
  };

  const statusText = () => {
    if (term.length < MIN_QUERY) return 'Type at least 2 letters of a name or email';
    if (searching) return 'Searching...';
    if (result.error) return `Search failed: ${result.error}`;
    return 'No matching people';
  };

  return (
    <TagPicker
      onOptionSelect={handleSelect}
      selectedOptions={value.map((p) => p.email)}
      disabled={disabled}
    >
      <TagPickerControl expandIcon={searching ? <Spinner size="extra-tiny" /> : undefined}>
        <TagPickerGroup aria-label="People in CC">
          {value.map((person) => (
            <Tag
              key={person.email}
              shape="rounded"
              value={person.email}
              media={<Avatar aria-hidden name={person.name} color="colorful" />}
              title={person.email}
            >
              {person.name}
            </Tag>
          ))}
        </TagPickerGroup>
        <TagPickerInput
          aria-label="Search people to CC"
          placeholder={value.length === 0 ? placeholder : undefined}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </TagPickerControl>
      <TagPickerList>
        {options.length > 0 ? (
          options.map((person) => (
            <TagPickerOption
              key={person.email}
              value={person.email}
              secondaryContent={person.email}
              media={<Avatar aria-hidden name={person.name} color="colorful" />}
            >
              {person.name}
            </TagPickerOption>
          ))
        ) : (
          <TagPickerOption value={NO_RESULTS}>{statusText()}</TagPickerOption>
        )}
      </TagPickerList>
    </TagPicker>
  );
}
