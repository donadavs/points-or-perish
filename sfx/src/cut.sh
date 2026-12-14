# name src start end
cut(){ n=$1; src=$2; s=$3; e=$4; d=$(python3 -c "print(round($e-$s+0.06,3))"); ss=$(python3 -c "print(max(0,$s-0.03))")
 ffmpeg -v error -y -ss $ss -t $d -i "$src" -ac 1 -ar 24000 -af "highpass=f=120,afade=t=in:d=0.015,areverse,afade=t=in:d=0.04,areverse" /tmp/sfxout/$n.wav
 mx=$(ffmpeg -hide_banner -i /tmp/sfxout/$n.wav -af volumedetect -f null - 2>&1 | grep -o "max_volume: [-0-9.]*" | awk '{print $2}')
 g=$(python3 -c "print(-1.0-($mx))")
 ffmpeg -v error -y -i /tmp/sfxout/$n.wav -af "volume=${g}dB" -c:a libopus -b:a 28k -vbr on -application audio /tmp/sfxout/$n.ogg; rm /tmp/sfxout/$n.wav
 echo "$n $(stat -c%s /tmp/sfxout/$n.ogg) gain=$g"; }
cut cat_meow1 Meow_of_a_Siamese_cat_-_freemaster2.wav 0 1.04
cut cat_meow2 Maullido_de_gata_hembra_joven.ogg 0 1.17
cut cat_meow3 "2015-11-24.νιαούρισμα.Νιάου.noise_reduced.flac" 0.24 0.87
cut cat_mrrp1 GettingOutImpatient.ogg 0.16 0.63
cut cat_mrrp2 GettingOutImpatient.ogg 0.91 1.13
cut cat_meow4 GettingOutImpatient.ogg 2.14 3.33
cut cat_meow5 GettingOutImpatient.ogg 4.58 5.43
cut cat_meow6 GettingOutImpatient.ogg 6.22 7.13
cut cat_plead1 Meow_of_a_pleading_cat.oga 0.31 1.48
cut cat_plead2 Meow_of_a_pleading_cat.oga 3.64 4.77
cut cat_plead3 Meow_of_a_pleading_cat.oga 6.73 7.56
cut cat_plead4 Meow_of_a_pleading_cat.oga 9.45 11.26
cut cat_hiss1 Cat_hissing_-_Zabuhailo.wav 1.35 2.03
cut cat_hiss2 Cat_hissing_-_Zabuhailo.wav 0.99 1.16
