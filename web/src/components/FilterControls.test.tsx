import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { useFilters } from '../lib/FiltersContext';
import { renderApp } from '../test-utils';
import { FilterControls } from './FilterControls';

function Probe() {
  const { filters } = useFilters();
  return <output data-testid="filters">{JSON.stringify(filters)}</output>;
}
const current = () => JSON.parse(screen.getByTestId('filters').textContent!) as Record<string, unknown>;

function setup() {
  renderApp(
    <>
      <FilterControls sections={['operation', 'rentTerm', 'bedrooms', 'propertyType', 'price']} />
      <Probe />
    </>,
  );
  return userEvent.setup();
}

describe('FilterControls', () => {
  it('lets several bedroom buckets be picked, and "Any" clears them', async () => {
    const user = setup();
    await user.click(screen.getByRole('button', { name: '1' }));
    await user.click(screen.getByRole('button', { name: '4+' }));
    expect(current().bedrooms).toEqual(['1', '4+']);
    await user.click(screen.getByRole('button', { name: '1' }));
    expect(current().bedrooms).toEqual(['4+']);
    const anyButtons = screen.getAllByRole('button', { name: 'Any' });
    await user.click(anyButtons[anyButtons.length - 1]!); // the bedrooms "Any" comes last of the toggle chips
    expect(current().bedrooms).toEqual([]);
  });

  it('hides the rent term once the deal is a purchase, and forgets it', async () => {
    const user = setup();
    await user.click(screen.getByRole('radio', { name: 'Rent' }));
    await user.click(screen.getByRole('radio', { name: 'Daily' }));
    expect(current().rentTerm).toBe('daily');
    await user.click(screen.getByRole('radio', { name: 'Buy' }));
    expect(screen.queryByText('Rent term')).not.toBeInTheDocument();
    expect(current().rentTerm).toBeUndefined();
  });

  it('writes price bounds as numbers and clears them when emptied', async () => {
    const user = setup();
    await user.type(screen.getByPlaceholderText('Min'), '800');
    await user.type(screen.getByPlaceholderText('Max'), '1500');
    expect(current().minPrice).toBe(800);
    expect(current().maxPrice).toBe(1500);
    await user.clear(screen.getByPlaceholderText('Max'));
    expect(current().maxPrice).toBeUndefined();
  });

  it('changes the property type', async () => {
    const user = setup();
    await user.click(screen.getByRole('radio', { name: 'House' }));
    expect(current().propertyType).toBe('house');
  });
});
