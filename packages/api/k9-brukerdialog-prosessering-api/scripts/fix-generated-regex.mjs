#!/usr/bin/env node

import { fixAndFormatGeneratedCode } from '@sif/codegen';

fixAndFormatGeneratedCode('src/generated', {
    patterns: {
        /**
         * Specen modellerer omsorgsstønad og fosterhjemsgodtgjørelse med allOf, der basistypens
         * type-enum ikke matcher variantenes literal. Hey API lager en intersection som da aldri
         * validerer, så basistypens type må utelates.
         */
        omitBaseZodDiscriminator: {
            pattern:
                /export const \S+ = z\S+\.and\(\s*z\.object\(\{[\s\S]*?type: z\.literal\('[^']+'\),[\s\S]*?\}\),\s*\);/g,
            replacement: (match) => match.replace('.and(', '.omit({ type: true }).and('),
            filePattern: /pleiepenger-sykt-barn-soknad\/zod\.gen\.ts$/,
            description: 'base discriminator omitted from generated Zod intersections',
        },
    },
});
