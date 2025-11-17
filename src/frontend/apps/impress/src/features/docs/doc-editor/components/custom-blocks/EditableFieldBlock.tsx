import {
  BlockConfig,
  BlockNoDefaults,
  BlockNoteEditor,
  InlineContentSchema,
  StyleSchema,
  defaultProps,
} from '@blocknote/core';
import { createReactBlockSpec } from '@blocknote/react';
import React, { useEffect, useRef, useState } from 'react';

type CreateEditableFieldBlockConfig = BlockConfig<
  'editable-field',
  {
    textAlignment: typeof defaultProps.textAlignment;
    backgroundColor: typeof defaultProps.backgroundColor;
    label: { default: '' };
    value: { default: '' };
    placeholder: { default: '' };
    fieldName: { default: '' };
  },
  'none'
>;

interface EditableFieldComponentProps {
  block: BlockNoDefaults<
    Record<'editable-field', CreateEditableFieldBlockConfig>,
    InlineContentSchema,
    StyleSchema
  >;
  editor: BlockNoteEditor<
    Record<'editable-field', CreateEditableFieldBlockConfig>,
    InlineContentSchema,
    StyleSchema
  >;
  onSave?: (fieldName: string, value: string) => void;
}

const EditableFieldComponent = ({
  block,
  onSave,
}: EditableFieldComponentProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(block.props.value || '');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleClick = () => {
    if (!isEditing) {
      setIsEditing(true);
      setEditValue(block.props.value || '');
    }
  };

  const handleSave = () => {
    setIsEditing(false);
    if (onSave && block.props.fieldName) {
      onSave(block.props.fieldName, editValue);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      setIsEditing(false);
      setEditValue(block.props.value || '');
    }
  };

  const handleBlur = () => {
    handleSave();
  };

  const displayValue =
    block.props.value || block.props.placeholder || 'Not specified';
  const isPlaceholder = !block.props.value;

  return (
    <div
      contentEditable={false}
      style={{
        margin: 0,
        lineHeight: '1.6',
        outline: 'none',
        display: 'inline-block',
        width: '100%',
      }}
    >
      <strong>{block.props.label}: </strong>
      {isEditing ? (
        <input
          ref={inputRef}
          type="text"
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          style={{
            border: 'none',
            outline: 'none',
            background: 'transparent',
            font: 'inherit',
            padding: 0,
            margin: 0,
            width: 'auto',
            minWidth: '200px',
          }}
        />
      ) : (
        <span
          onClick={handleClick}
          style={{
            cursor: 'pointer',
            opacity: isPlaceholder ? 0.5 : 1,
            fontStyle: isPlaceholder ? 'italic' : 'normal',
          }}
        >
          {displayValue}
        </span>
      )}
    </div>
  );
};

export const createEditableFieldBlock = (
  onSave?: (fieldName: string, value: string) => void,
) =>
  createReactBlockSpec(
    {
      type: 'editable-field',
      propSchema: {
        textAlignment: defaultProps.textAlignment,
        backgroundColor: { default: 'default' as const },
        label: { default: '' },
        value: { default: '' },
        placeholder: { default: '' },
        fieldName: { default: '' },
      },
      content: 'none',
    },
    {
      render: ({ block, editor }) => (
        <EditableFieldComponent block={block} editor={editor} onSave={onSave} />
      ),
    },
  );
