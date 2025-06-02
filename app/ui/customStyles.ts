import { SelectOption } from "@/types/globals";
import { GroupBase, OptionProps, StylesConfig } from "react-select";

// Custom colors for the dropdowns
export const customSelectStyles: StylesConfig<unknown, boolean, GroupBase<unknown>> = {
  option: (provided, state: OptionProps<unknown, boolean, GroupBase<unknown>>) => {
    // Cast state.data to SelectOption to access its properties
    const optionData = state.data as SelectOption;

    return {
      ...provided,
      zIndex: 10,
      backgroundColor: state.isSelected
        ? '#9e9e9e'
        : state.isFocused
        ? '#f0f0f0'
        : 'transparent',
      color: state.isSelected ? 'white' : 'black',
      fontWeight: state.isSelected ? 'bold' : 'normal',
      ...(optionData.value === '' && {
        fontStyle: 'italic',
        color: '#757575',
      }),
    };
  },
};