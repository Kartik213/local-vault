use zeroize::Zeroize;

pub fn zeroize_string(s: &mut String) {
    s.zeroize();
}

pub fn zeroize_bytes(b: &mut Vec<u8>) {
    b.zeroize();
}

pub fn zeroize_fixed_32(b: &mut [u8; 32]) {
    b.zeroize();
}
