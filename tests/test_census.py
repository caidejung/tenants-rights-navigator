import pytest

from navigator.census import reconcile

GAZ = "USPS\tGEOID\tNAME\nAL\t01001\tAutauga County\n"
REF = "SUMLEV,STATE,COUNTY,STNAME,CTYNAME\n040,01,000,Alabama,Alabama\n050,01,001,Alabama,Autauga County\n"


def test_preserves_zero():
    assert [a.code for a in reconcile(GAZ, REF)] == ["01", "01001"]


@pytest.mark.parametrize(
    "bad",
    [
        GAZ + "AL\t01001\tAutauga County\n",
        GAZ.replace("Autauga", "Changed"),
        GAZ.splitlines()[0],
        GAZ.replace("01001", "1001"),
    ],
)
def test_reject_mismatch(bad):
    with pytest.raises(ValueError):
        reconcile(bad, REF)
