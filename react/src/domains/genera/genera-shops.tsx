export interface MockProd {
name?: string;
price?: string;
}

export function ShopMockGrid({ prods }: { prods: MockProd[] }): React.JSX.Element {
  const rows = prods.length ? prods : [{ name: 'Product', price: '—' }, { name: 'Product', price: '—' }, { name: 'Product', price: '—' }];
  return (
    <>
{rows.slice(0, 6).map((p, i) => (
        <div key={i} className="shop-mock-card">
<div className="shop-mock-img"></div>
<b>{p.name}</b>
<span>{p.price || ''}</span>
</div>
      ))}
</>
  );
}

export interface ShopProd {
title?: string;
name?: string;
price?: string;
}

export function ShopProdBoard({ prods }: { prods: ShopProd[] }): React.JSX.Element {
  if (!prods.length) {
    return <p className="empty">No products</p>;
  }
  return (
    <>
{prods.map((x, i) => (
        <div key={i} className="shop-prod-card">
<b>{x.title || x.name}</b>
<span>{x.price || ''}</span>
</div>
      ))}
</>
  );
}
