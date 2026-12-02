import React, { useState, useMemo, useId } from "react";
import { parseContractsCategoriesSorted } from "@src/utils/parseContractsCategories";
import { Address } from "@src/types/common";
import { LOCAL_USER_ADDR } from "@src/utils/constants";
import { useAppSelector } from "@src/store/utils/hooks";
import { useTranslation } from "@src/i18n/useTranslation";
interface ContractSelectorProps {
  setSelectedContract: (addr: Address | "") => void;
  variant?: "dark" | "light";
}

export const ContractSelector: React.FC<ContractSelectorProps> = ({
  setSelectedContract,
  variant = "dark",
}) => {
  const { t } = useTranslation();

  const localContractsRaw = useAppSelector(
    (state) => state.localAnthology.userContracts[LOCAL_USER_ADDR]
  );
  const receivedFrom = useAppSelector(
    (state) => state.localAnthology.receivedFrom
  );
  const localContracts = useMemo(
    () =>
      (localContractsRaw || []).filter((addr) => !receivedFrom?.[addr]),
    [localContractsRaw, receivedFrom]
  );
  const localTitles = useAppSelector(
    (state) => state.localAnthology.contractsTitles
  );

  // WCAG 3.3.2 / 4.1.2 — label/control associations.
  const categorySelectId = useId();
  const subcategorySelectId = useId();

  const userContractsList = useMemo(() => {
    const contracts = localContracts.map((address, index) => ({
      address,
      title: localTitles[address],
      originalIndex: index,
    }));
    return parseContractsCategoriesSorted(contracts);
  }, [localTitles, localContracts]);

  const [selectedCategory, setSelectedCategory] = useState<string>(
    userContractsList.uncategorized.length > 0 ? "Other" : ""
  );
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>("");
  const [selectedAddress, setSelectedAddress] = useState<string>("");

  const categoryOptions = useMemo(() => {
    if (userContractsList.uncategorized.length > 0) {
      return ["Other", ...Object.keys(userContractsList.categories)];
    }

    return ["Select Category", ...Object.keys(userContractsList.categories)];
  }, [userContractsList.categories, userContractsList.uncategorized]);

  const subcategoryOptions = useMemo(() => {
    if (selectedCategory === "Other") return [];
    if (selectedCategory && userContractsList.categories[selectedCategory]) {
      return Object.keys(
        userContractsList.categories[selectedCategory].subcategories
      );
    }
    return [];
  }, [selectedCategory, userContractsList.categories]);

  const filteredContracts = useMemo(() => {
    if (selectedCategory === "Other") return userContractsList.uncategorized;
    if (!selectedCategory) return [];
    if (!selectedSubcategory)
      return userContractsList.categories[selectedCategory]?.items || [];
    return (
      userContractsList.categories[selectedCategory]?.subcategories[
        selectedSubcategory
      ] || []
    );
  }, [selectedCategory, selectedSubcategory, userContractsList]);

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedCategory(e.target.value);
    setSelectedSubcategory("");
    setSelectedAddress("");
    setSelectedContract("");
  };

  const handleSubcategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedSubcategory(e.target.value);
    setSelectedAddress("");
    setSelectedContract("");
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "10px",
        width: "100%",
        padding: "10px",
        maxWidth: "350px",
        boxSizing: "border-box",
        backgroundColor:
          variant === "light" ? "#cbd5e1" : "rgba(255, 255, 255, 0.06)",
        borderRadius: "10px",
      }}
    >
      <label htmlFor={categorySelectId}>{t("selector.category")} </label>
      <select
        id={categorySelectId}
        value={selectedCategory}
        onChange={handleCategoryChange}
        style={{
          width: "100%",
          maxWidth: "100%",
          minHeight: "30px",
          border: "1px solid #94a3b8",
          borderRadius: "6px",
          padding: "4px 8px",
          boxSizing: "border-box",
        }}
      >
        {/* <option value="">No Category</option> */}
        {categoryOptions.map((category) => (
          <option translate="no" key={category} value={category}>
            {category === "Other"
              ? t("common.other")
              : category === "Select Category"
              ? t("selector.selectCategory")
              : category}
          </option>
        ))}
      </select>

      {/*       <div
        style={{ minHeight: "40px", display: "flex", flexDirection: "column" }}
      > */}
      {subcategoryOptions.length > 0 && (
        <>
          <label htmlFor={subcategorySelectId}>{t("selector.subcategory")} </label>

          <select
            id={subcategorySelectId}
            value={selectedSubcategory}
            onChange={handleSubcategoryChange}
            style={{
              width: "100%",
              maxWidth: "100%",
              minHeight: "30px",
              marginTop: "10px",
              border: "1px solid #94a3b8",
              borderRadius: "6px",
              padding: "4px 8px",
              boxSizing: "border-box",
            }}
          >
            <option value="">{t("selector.noSubcategory")}</option>
            {subcategoryOptions.map((subcategory) => (
              <option translate="no" key={subcategory} value={subcategory}>
                {subcategory}
              </option>
            ))}
          </select>
        </>
      )}
      {/*       </div> */}

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <br />
        {/*  <h3>Memoirs</h3> */}
        <ul
          style={{
            minHeight: filteredContracts.length > 0 ? "100px" : "0",
            //border: "1px solid #ccc",
            padding: "0px 10px 10px 10px",
          }}
        >
          {filteredContracts.map((contract) => (
            <li key={contract.address}>
              <button
                type="button"
                translate="no"
                onClick={() => {
                  setSelectedAddress(contract.address);
                  setSelectedContract(contract.address as Address);
                }}
                aria-pressed={selectedAddress === contract.address}
                style={{
                  cursor: "pointer",
                  background: "none",
                  border: "none",
                  padding: 0,
                  textAlign: "left",
                  color:
                    selectedAddress === contract.address
                      ? variant === "light"
                        ? "#0891b2"
                        : "#22d3ee"
                      : variant === "light"
                      ? "#1a1a1a"
                      : "white",
                  fontWeight:
                    selectedAddress === contract.address ? 600 : 400,
                }}
              >
                {contract.title}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
