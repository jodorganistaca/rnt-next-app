// Custom colors for the dropdowns
export const customSelectStyles = {
    option: (provided: any, state: any) => ({
        ...provided,
        backgroundColor: state.isSelected ? '#9e9e9e' : state.isFocused ? '#f0f0f0' : 'transparent',
        color: state.isSelected ? 'white' : 'black',
    }),
};