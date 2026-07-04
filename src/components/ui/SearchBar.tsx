import { MdSearch } from 'react-icons/md';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  width?: number;
}

function SearchBar({ value, onChange, placeholder = 'Search...', width }: SearchBarProps) {
  return (
    <div className="ui-search" style={width ? { width } : undefined}>
      <MdSearch size={16} className="ui-search__icon" />
      <input
        type="text"
        className="ui-search__input"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

export default SearchBar;
