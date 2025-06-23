// Imports
import { SelectOption } from "@/types/globals";
import { GroupBase, OptionProps, StylesConfig } from "react-select";

/**
 * Custom styles configuration for a React Select dropdown.
 *
 * This object defines the visual styling of each option in the dropdown.
 * It modifies background color, font color, and font weight based on the
 * selection or focus state of each option.
 *
 * Special styling is applied to options with an empty string (`''`) as their value,
 * making them appear italic and greyed out to visually indicate they are placeholders or special entries.
 *
 * @type {StylesConfig<unknown, boolean, GroupBase<unknown>>}
 */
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