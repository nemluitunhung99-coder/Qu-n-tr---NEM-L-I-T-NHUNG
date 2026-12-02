import React, { useMemo, useState } from 'react';
import { Supplier } from '../types';

interface SuppliersScreenProps {
  suppliers: Supplier[];
  onAddSupplier: (supplier: Supplier) => void;
}

export const SuppliersScreen: React.FC<SuppliersScreenProps> = ({
  suppliers,
  onAddSupplier,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [zaloSupplier, setZaloSupplier] = useState<Supplier | null>(null);
  const [zaloMessage, setZaloMessage] = useState('');
  const [copied, setCopied] = useState(false);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [supName, setSupName] = useState('');
  const [supContact, setSupContact] = useState('');
  const [supPhone, setSupPhone] = useState('');
  const [supCat, setSupCat] = useState('');
  const [supProducts, setSupProducts] = useState('');
  const [supTerms, setSupTerms] = useState('');

  const filteredSuppliers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return suppliers;
    return suppliers.filter((s) =>
      `${s.name} ${s.contactName} ${s.phone} ${s.category} ${s.productsDesc} ${s.searchKeywords}`
        .toLowerCase()
        .includes(q)
    );
  }, [suppliers, searchQuery]);

  const handleOpenZalo = (supplier: Supplier) => {
    setZaloSupplier(supplier);
    setCopied(false);
    setZaloMessage(
      `Chào ${supplier.contactName}, Nem Lụi Tú Nhung xin đặt hàng sáng mai (${supplier.category}) giao về 3 cơ sở nhé.`
    );
  };

  const handleCopyZalo = async () => {
    try {
      await navigator.clipboard.writeText(zaloMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
    }
  };

  const handleSaveSupplier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supName.trim() || !supPhone.trim()) return;
    onAddSupplier({
      id: `sup-${Date.now()}`,
      name: supName.trim(),
      contactName: supContact.trim() || 'Đầu mối',
      phone: supPhone.trim(),
      category: supCat.trim() || 'Nguyên liệu',
      productsDesc: supProducts.trim() || 'Giao hàng theo đơn đặt hàng',
      paymentTerms: supTerms.trim() || 'Thanh toán khi nhận hàng',
      searchKeywords: `${supName} ${supContact} ${supPhone} ${supCat} ${supProducts}`.toLowerCase(),
    });
    setSupName('');
    setSupContact('');
    setSupPhone('');
    setSupCat('');
    setSupProducts('');
    setSupTerms('');
    setAddModalOpen(false);
  };

  return (
    <div className="flex flex-col gap-4 lg:gap-6">
      {/* Searchbar & Add Button */}
      <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
        <div
          role="search"
          className="flex-1 relative flex items-center bg-light-surface-container-lowest border border-light-outline-variant rounded-full px-3.5 py-2.5 focus-within:border-light-primary focus-within:ring-1 focus-within:ring-light-primary"
        >
          <span
            className="material-symbols-outlined text-light-outline text-[20px] mr-2"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            aria-label="Tìm đầu mối"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm tên đầu mối, số điện thoại, mặt hàng..."
            className="w-full bg-transparent border-none p-0 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:outline-none focus:ring-0"
          />
        </div>
        <button
          type="button"
          onClick={() => setAddModalOpen(true)}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            person_add
          </span>
          <span>Thêm đầu mối</span>
        </button>
      </div>

      {/* Supplier Count Header */}
      <div className="flex items-center justify-between">
        <h2 className="font-title text-title-md text-light-on-surface">
          {filteredSuppliers.length} đầu mối đang hợp tác
        </h2>
        <span className="font-body text-body-sm text-light-on-surface-variant">Giao 3 cơ sở</span>
      </div>

      {/* Supplier Action Cards */}
      {filteredSuppliers.length === 0 ? (
        <div className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-8 text-center flex flex-col items-center gap-2">
          <span className="material-symbols-outlined text-[32px] text-light-outline">contacts</span>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Không tìm thấy đầu mối phù hợp.
          </p>
        </div>
      ) : (
        <section aria-label="Danh sách đầu mối" className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {filteredSuppliers.map((sup) => {
            const cleanTel = sup.phone.replace(/\s+/g, '');
            const isDebtTerm = sup.paymentTerms.toLowerCase().includes('công nợ');
            return (
              <article
                key={sup.id}
                className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-title text-title-md text-light-on-surface">
                        {sup.name}
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {sup.contactName} · {sup.phone}
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-light-surface-container text-light-on-surface-variant font-label text-label-sm shrink-0">
                      {sup.category}
                    </span>
                  </div>

                  <div className="flex flex-col gap-1">
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {sup.productsDesc}
                    </p>
                    <p
                      className={`font-body text-body-sm ${
                        isDebtTerm ? 'text-light-primary font-medium' : 'text-light-on-surface-variant'
                      }`}
                    >
                      {sup.paymentTerms}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2.5 border-t border-light-outline-variant/40">
                  <a
                    href={`tel:${cleanTel}`}
                    className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-md transition-colors hover:bg-light-primary-container whitespace-nowrap"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      call
                    </span>
                    <span>Gọi ngay</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleOpenZalo(sup)}
                    className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full bg-light-surface-container-high text-light-on-surface font-label text-label-md transition-colors hover:bg-light-surface-container-highest whitespace-nowrap"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      chat
                    </span>
                    <span>Nhắn Zalo</span>
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Zalo Quick Message Modal */}
      {zaloSupplier && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="zalo-modal-title"
          className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-end sm:items-center justify-center"
          onClick={(e) => {
            if (e.target === e.currentTarget) setZaloSupplier(null);
          }}
        >
          <div className="w-full max-w-[430px] bg-light-surface-container-lowest rounded-t-xl sm:rounded-xl p-6 flex flex-col gap-4 border-t sm:border border-light-outline-variant">
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-primary uppercase">
                  Đặt hàng qua Zalo
                </span>
                <h2 id="zalo-modal-title" className="font-title text-title-lg text-light-on-surface">
                  {zaloSupplier.name}
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {zaloSupplier.contactName} · {zaloSupplier.phone}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setZaloSupplier(null)}
                aria-label="Đóng"
                className="w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface flex items-center justify-center hover:bg-light-surface-container shrink-0"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="zalo-msg-input"
                className="font-label text-label-sm text-light-on-surface-variant"
              >
                Nội dung tin nhắn mẫu
              </label>
              <textarea
                id="zalo-msg-input"
                rows={3}
                value={zaloMessage}
                onChange={(e) => setZaloMessage(e.target.value)}
                className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-md px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleCopyZalo}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full bg-light-surface-container-high text-light-on-surface font-label text-label-md hover:bg-light-surface-container-highest transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  {copied ? 'check' : 'content_copy'}
                </span>
                <span>{copied ? 'Đã sao chép' : 'Sao chép tin'}</span>
              </button>
              <a
                href={`https://zalo.me/${zaloSupplier.phone.replace(/\s+/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  open_in_new
                </span>
                <span>Mở Zalo</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Thêm đầu mối mới */}
      {addModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-sup-title"
          className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-end sm:items-center justify-center"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAddModalOpen(false);
          }}
        >
          <form
            onSubmit={handleSaveSupplier}
            className="w-full max-w-[430px] bg-light-surface-container-lowest rounded-t-xl sm:rounded-xl p-6 flex flex-col gap-4 border-t sm:border border-light-outline-variant max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 id="add-sup-title" className="font-title text-title-lg text-light-on-surface">
                Thêm đầu mối mới
              </h2>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                aria-label="Đóng"
                className="w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface flex items-center justify-center hover:bg-light-surface-container"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label htmlFor="sup-name" className="font-label text-label-sm text-light-on-surface-variant">
                  Tên đầu mối / Cơ sở cung cấp
                </label>
                <input
                  id="sup-name"
                  type="text"
                  required
                  value={supName}
                  onChange={(e) => setSupName(e.target.value)}
                  placeholder="VD: Cơ sở Bún Tươi Hoàng Mai"
                  className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-md px-3 py-2 font-body text-body-md text-light-on-surface"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col gap-1">
                  <label htmlFor="sup-contact" className="font-label text-label-sm text-light-on-surface-variant">
                    Người liên hệ
                  </label>
                  <input
                    id="sup-contact"
                    type="text"
                    value={supContact}
                    onChange={(e) => setSupContact(e.target.value)}
                    placeholder="VD: Cô Mai"
                    className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-md px-3 py-2 font-body text-body-md text-light-on-surface"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="sup-phone" className="font-label text-label-sm text-light-on-surface-variant">
                    Số điện thoại
                  </label>
                  <input
                    id="sup-phone"
                    type="tel"
                    required
                    value={supPhone}
                    onChange={(e) => setSupPhone(e.target.value)}
                    placeholder="0912 345 678"
                    className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-md px-3 py-2 font-body text-body-md text-light-on-surface tabular-nums"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="sup-cat" className="font-label text-label-sm text-light-on-surface-variant">
                  Nhóm mặt hàng
                </label>
                <input
                  id="sup-cat"
                  type="text"
                  value={supCat}
                  onChange={(e) => setSupCat(e.target.value)}
                  placeholder="VD: Bún Phở"
                  className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-md px-3 py-2 font-body text-body-md text-light-on-surface"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="sup-products" className="font-label text-label-sm text-light-on-surface-variant">
                  Mô tả hàng &amp; lịch giao
                </label>
                <input
                  id="sup-products"
                  type="text"
                  value={supProducts}
                  onChange={(e) => setSupProducts(e.target.value)}
                  placeholder="VD: Bún tươi giao 06:00 sáng hàng ngày"
                  className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-md px-3 py-2 font-body text-body-md text-light-on-surface"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="sup-terms" className="font-label text-label-sm text-light-on-surface-variant">
                  Hình thức thanh toán / Công nợ
                </label>
                <input
                  id="sup-terms"
                  type="text"
                  value={supTerms}
                  onChange={(e) => setSupTerms(e.target.value)}
                  placeholder="VD: Công nợ chốt cuối tuần"
                  className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-md px-3 py-2 font-body text-body-md text-light-on-surface"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 px-4 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors"
            >
              Lưu đầu mối mới
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
