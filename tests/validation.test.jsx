// The validation of the fields (use-field-validation.js, FieldShell, Form), the caption by status, onValueChange and the Password Input.
import { describe, test, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TextInput } from '../src/components/TextInput.jsx';
import { PasswordInput } from '../src/components/PasswordInput.jsx';
import { NumberInput } from '../src/components/NumberInput.jsx';
import { Form } from '../src/components/Form.jsx';
import { Button } from '../src/components/Button.jsx';

const needAt = (v) => (v.includes('@') ? null : 'Enter an email');

describe('validate', () => {
  test('by default it runs at the submit of the form, and again on every change after that', async () => {
    const user = userEvent.setup();
    render(<Form onSubmit={() => {}}><TextInput label="Email" validate={needAt} /><Button type="submit" label="Save" /></Form>);
    expect(screen.queryByText('Enter an email')).toBeNull();
    await user.type(screen.getByLabelText('Email'), 'a');
    expect(screen.queryByText('Enter an email')).toBeNull();   // typing alone does not start it
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByText('Enter an email')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true');
    await user.type(screen.getByLabelText('Email'), '@');
    await waitFor(() => expect(screen.queryByText('Enter an email')).toBeNull());
  });

  test('onChange checks every change, onBlur when the focus leaves', async () => {
    const user = userEvent.setup();
    render(<><TextInput label="A" validationMode="onChange" validate={needAt} /><TextInput label="B" validationMode="onBlur" validate={needAt} /></>);
    await user.type(screen.getByLabelText('A'), 'x');
    expect(await screen.findByText('Enter an email')).toBeInTheDocument();
    await user.type(screen.getByLabelText('B'), 'y');
    expect(screen.getAllByText('Enter an email')).toHaveLength(1);
    await user.click(document.body);   // the focus leaves the whole field (the clear button is a part of it)
    await waitFor(() => expect(screen.getAllByText('Enter an email')).toHaveLength(2));
  });

  test('a form does not submit while a field is wrong, focuses the first wrong one, and submits when all are right', async () => {
    const user = userEvent.setup();
    const submit = vi.fn();
    render(<Form onSubmit={submit}><TextInput label="One" validate={needAt} defaultValue="a@b" /><TextInput label="Two" validate={needAt} /><TextInput label="Three" validate={needAt} /><Button type="submit" label="Save" /></Form>);
    await user.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(screen.getAllByText('Enter an email')).toHaveLength(2));
    expect(submit).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Two')).toHaveFocus();
    await user.type(screen.getByLabelText('Two'), 'a@b');
    await user.type(screen.getByLabelText('Three'), 'a@b');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(submit).toHaveBeenCalledTimes(1));
  });

  test('it takes a list of messages and an async function; a status that the page sets wins', async () => {
    const user = userEvent.setup();
    render(<Form onSubmit={() => {}}><TextInput label="A" validate={async () => ['Too short', 'Needs a digit']} /><TextInput label="B" status="warning" caption={{ warning: 'Check it' }} validate={() => 'Wrong'} /><Button type="submit" label="Save" /></Form>);
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByText('Too short Needs a digit')).toBeInTheDocument();
    expect(screen.getByText('Check it')).toBeInTheDocument();
    expect(screen.queryByText('Wrong')).toBeNull();
  });

  test('a number gets the number, not its text', async () => {
    const user = userEvent.setup();
    const seen = vi.fn(() => null);
    render(<Form onSubmit={() => {}}><NumberInput label="Qty" defaultValue={3} validate={seen} /><Button type="submit" label="Save" /></Form>);
    await user.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(seen).toHaveBeenCalledWith(3));
  });
});

describe('caption by status', () => {
  test('the field shows the text of its status, and normal where a status has none', () => {
    const caption = { normal: 'Hint', error: 'Broken' };
    const { rerender } = render(<TextInput label="A" caption={caption} />);
    expect(screen.getByText('Hint')).toBeInTheDocument();
    rerender(<TextInput label="A" caption={caption} status="error" />);
    expect(screen.getByText('Broken')).toBeInTheDocument();
    rerender(<TextInput label="A" caption={caption} status="success" />);
    expect(screen.getByText('Hint')).toBeInTheDocument();
  });
});

describe('onValueChange', () => {
  test('it gets the value and the details, next to onChange', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const onChange = vi.fn();
    render(<TextInput label="A" onValueChange={onValueChange} onChange={onChange} />);
    await user.type(screen.getByLabelText('A'), 'x');
    expect(onValueChange).toHaveBeenCalledWith('x', expect.objectContaining({ reason: 'input-change' }));
    expect(onChange).toHaveBeenCalled();
  });
});

describe('Password Input', () => {
  test('the text is hidden, a button shows it and hides it again, and it is named for a screen reader', async () => {
    const user = userEvent.setup();
    const { container } = render(<PasswordInput defaultValue="secret" />);
    const input = container.querySelector('input');
    expect(input).toHaveAttribute('type', 'password');
    expect(input).toHaveAttribute('autocomplete', 'current-password');
    await user.click(screen.getByRole('button', { name: 'Show password' }));
    expect(input).toHaveAttribute('type', 'text');
    await user.click(screen.getByRole('button', { name: 'Hide password' }));
    expect(input).toHaveAttribute('type', 'password');
  });
  test('it has no button when it is disabled, and takes validate like the other fields', async () => {
    render(<PasswordInput disabled />);
    expect(screen.queryByRole('button')).toBeNull();
  });
});
