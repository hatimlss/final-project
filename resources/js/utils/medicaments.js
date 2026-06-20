let medicamentKeyCounter = 0

export function createEmptyMedicament() {
  medicamentKeyCounter += 1
  return {
    _key: medicamentKeyCounter,
    nom: '',
    dosage: '',
    frequence: '',
    duree: '',
    instructions: '',
  }
}

export function withMedicamentKeys(medicaments) {
  return (medicaments ?? []).map((med) =>
    med._key != null ? med : { ...med, _key: ++medicamentKeyCounter }
  )
}

export function isMedicamentEmpty(med) {
  return !(
    med?.nom?.trim() ||
    med?.dosage?.trim() ||
    med?.frequence?.trim() ||
    med?.duree?.trim() ||
    med?.instructions?.trim()
  )
}

export function isMedicamentComplete(med) {
  return !!(med?.nom?.trim() && med?.dosage?.trim() && med?.frequence?.trim() && med?.duree?.trim())
}

export function pruneEmptyMedicaments(medicaments) {
  return (medicaments ?? []).filter((m) => !isMedicamentEmpty(m))
}

export function validateMedicamentsList(medicaments) {
  const filled = pruneEmptyMedicaments(medicaments)
  if (!filled.length) {
    return { valid: false, message: 'Ajoutez au moins un médicament.' }
  }

  const incompleteIndex = findFirstIncompleteMedicamentIndex(medicaments)
  if (incompleteIndex !== -1) {
    const displayNum = pruneEmptyMedicaments(medicaments.slice(0, incompleteIndex + 1)).length
    return {
      valid: false,
      message: `Complétez tous les champs obligatoires du médicament ${displayNum}.`,
    }
  }

  return { valid: true, message: '', medicaments: filled }
}

export function canAddMedicament(medicaments) {
  if (!medicaments?.length) return true
  return isMedicamentComplete(medicaments[medicaments.length - 1])
}

export function findFirstIncompleteMedicamentIndex(medicaments) {
  const filled = pruneEmptyMedicaments(medicaments)
  if (!filled.length) return 0
  for (let i = 0; i < medicaments.length; i++) {
    const med = medicaments[i]
    if (isMedicamentEmpty(med)) continue
    if (!isMedicamentComplete(med)) return i
  }
  return -1
}

export function medicamentsForApi(medicaments) {
  return pruneEmptyMedicaments(medicaments).map(({ nom, dosage, frequence, duree, instructions, id }) => ({
    ...(id != null ? { id } : {}),
    nom: nom.trim(),
    dosage: dosage.trim(),
    frequence: frequence.trim(),
    duree: duree.trim(),
    instructions: instructions?.trim() || '',
  }))
}
