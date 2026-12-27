"""Susunan bahan tiap tokoh. Nomor bahan sama dengan urutan warna di js/mesin/orang.js"""
from tokoh import *
KULIT, RAMBUT, HIAS, LUAR, DALAM, BAWAH, SEPATU, SOL, LOGAM, RIB, TALI, KAKI = range(12)
def rupa(n, bagian):
    J = dari_kisi
    if bagian == 'kepala':
        if n == 'raka': return [(KULIT, J(kepala(), 9000)), (RAMBUT, J(dasar_raka(), 2600)), (RAMBUT, rambut_raka())]
        if n == 'naya': return [(KULIT, J(kepala(telinga=False), 9000)), (RAMBUT, J(kerudung(), 14000, .6)), (HIAS, J(ciput(), 1100)), (LOGAM, J(bros(), 420, .5))]
        if n == 'lila': return [(KULIT, J(kepala(), 9000)), (RAMBUT, J(dasar_lila(), 4200)), (RAMBUT, rambut_lila()), (HIAS, J(baret(), 7000, .5))]
    if n == 'naya': return [(DALAM, J(gamis(), 5200)), (LUAR, J(kardigan(), 6400, .5)), (RIB, J(tepi_kardigan(), 4200, .5)), (SEPATU, J(sepatu(atas=-40.9), 900)), (SOL, J(sepatu(sol=True), 500))]
    if n == 'lila': return [(KULIT, J(leher(), 2000)), (DALAM, J(sweter(), 1800)), (RIB, J(kerah_tinggi(), 1800)), (LUAR, J(pinafore(), 8600, .5)), (LOGAM, J(kancing_lila(), 260, .5)), (KAKI, J(kaki(), 700)), (SEPATU, J(sepatu(), 1500)), (SOL, J(sepatu(sol=True), 700)), (TALI, J(sepatu(pita=True), 420))]
    return [(KULIT, J(leher(), 2000)), (LUAR, J(jaket(), 9000, .5)), (RIB, J(rib_jaket(), 1700, .5)), (LOGAM, J(kancing_jaket(), 620, .5)), (DALAM, J(kaus(), 1700)), (BAWAH, J(celana(), 3000)), (SEPATU, J(bot(), 2400)), (SOL, J(bot(sol=True), 1100)), (TALI, J(bot(tali=True), 700, .5))]
